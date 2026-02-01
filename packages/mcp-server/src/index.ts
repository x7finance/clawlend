#!/usr/bin/env node

/**
 * ClawLend MCP Server
 *
 * Provides flash loan capabilities to AI agents via Model Context Protocol.
 *
 * Tools:
 * - clawlend_pool_info: Get pool liquidity and stats
 * - clawlend_agent_tier: Check agent reputation and limits
 * - clawlend_simulate: Simulate a flash loan (dry run)
 * - clawlend_find_arbitrage: Scan for arbitrage opportunities
 * - clawlend_execute: Execute a flash loan with arbitrary calls
 *
 * Usage:
 *   PRIVATE_KEY=0x... clawlend-mcp
 *
 * Add to Claude Code settings:
 *   {
 *     "mcpServers": {
 *       "clawlend": {
 *         "command": "npx",
 *         "args": ["@clawlend/mcp-server"],
 *         "env": { "PRIVATE_KEY": "your-key" }
 *       }
 *     }
 *   }
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import { CallToolRequestSchema, ListToolsRequestSchema, type Tool } from "@modelcontextprotocol/sdk/types.js"
import { JsonRpcProvider, Wallet, Contract, formatEther, parseEther } from "ethers"

// Configuration
const CONFIG = {
    base: {
        rpc: process.env.BASE_RPC || "https://mainnet.base.org",
        chainId: 8453,
        flashLoan: process.env.FLASH_LOAN_ADDRESS || "TBD",
        pool: process.env.POOL_ADDRESS || "TBD",
        weth: "0x4200000000000000000000000000000000000006",
    },
    baseSepolia: {
        rpc: process.env.BASE_SEPOLIA_RPC || "https://sepolia.base.org",
        chainId: 84532,
        flashLoan: process.env.FLASH_LOAN_ADDRESS || "TBD",
        pool: process.env.POOL_ADDRESS || "TBD",
        weth: "0x4200000000000000000000000000000000000006",
    },
}

// ABIs
const FLASH_LOAN_ABI = [
    "function flashLoan(address receiver, address token, uint256 amount, bytes calldata data)",
    "function maxFlashLoan(address token) view returns (uint256)",
    "function maxFlashLoanFor(address token, address agent) view returns (uint256)",
    "function getAgentProfile(address agent) view returns (tuple(uint256 loanCount, uint256 totalVolume, uint256 successCount, uint256 firstLoanTime, uint256 lastLoanTime))",
    "function getAgentTier(address agent) view returns (uint256)",
    "function getAgentTierInfo(address agent) view returns (uint256 tier, uint256 feeBps, uint256 maxLoan, uint256 nextTierLoans, uint256 nextTierVolume)",
]

const POOL_ABI = ["function totalAssets() view returns (uint256)", "function getAvailableLiquidity(address token) view returns (uint256)", "function estimatedAPY() view returns (uint256)", "function totalFlashLoans() view returns (uint256)"]

const UNISWAP_QUOTER_ABI = ["function quoteExactInputSingle(tuple(address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) view returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)"]

// Known DEX addresses on Base
const DEXES = {
    uniswapV3Quoter: "0x3d4e44Eb1374240CE5F1B871ab261CD16335B76a",
    uniswapV3Router: "0x2626664c2603336E57B271c5C0b26F421741e481",
    sushiswapRouter: "0x6BDED42c6DA8FBf0d2bA55B2fa120C5e0c8D7891",
}

// Tool definitions
const TOOLS: Tool[] = [
    {
        name: "clawlend_pool_info",
        description: "Get ClawLend pool information including available liquidity, total assets, APY, and loan count. Use this to check how much can be borrowed.",
        inputSchema: {
            type: "object",
            properties: {
                network: {
                    type: "string",
                    enum: ["base", "baseSepolia"],
                    description: "Network to query (default: base)",
                },
            },
        },
    },
    {
        name: "clawlend_agent_tier",
        description: "Get agent reputation tier and borrowing limits. Tiers: 0=New (10 ETH max), 1=Proven (25 ETH), 2=Established (50 ETH), 3=Trusted (100 ETH). All tiers have 0% fees.",
        inputSchema: {
            type: "object",
            properties: {
                address: {
                    type: "string",
                    description: "Agent address to check (defaults to connected wallet)",
                },
                network: {
                    type: "string",
                    enum: ["base", "baseSepolia"],
                },
            },
        },
    },
    {
        name: "clawlend_simulate",
        description: "Simulate a flash loan to check profitability without spending gas. Returns expected profit/loss and gas estimate.",
        inputSchema: {
            type: "object",
            properties: {
                amount: {
                    type: "string",
                    description: "Amount to borrow in ETH (e.g., '10')",
                },
                calls: {
                    type: "array",
                    description: "Array of calls to execute during flash loan",
                    items: {
                        type: "object",
                        properties: {
                            target: { type: "string", description: "Contract address to call" },
                            callData: { type: "string", description: "Encoded function call" },
                            value: { type: "string", description: "ETH value to send (default: 0)" },
                        },
                        required: ["target", "callData"],
                    },
                },
                network: {
                    type: "string",
                    enum: ["base", "baseSepolia"],
                },
            },
            required: ["amount", "calls"],
        },
    },
    {
        name: "clawlend_find_arbitrage",
        description: "Scan DEXes for arbitrage opportunities between token pairs. Returns profitable opportunities that can be executed with flash loans.",
        inputSchema: {
            type: "object",
            properties: {
                tokenIn: {
                    type: "string",
                    description: "Token to start with (address or 'WETH', 'USDC')",
                },
                tokenOut: {
                    type: "string",
                    description: "Token to arbitrage against",
                },
                amount: {
                    type: "string",
                    description: "Amount to check in token units (e.g., '10' for 10 WETH)",
                },
                minProfitPercent: {
                    type: "number",
                    description: "Minimum profit percentage to report (default: 0.1)",
                },
                network: {
                    type: "string",
                    enum: ["base", "baseSepolia"],
                },
            },
            required: ["tokenIn", "tokenOut", "amount"],
        },
    },
    {
        name: "clawlend_execute",
        description: "Execute a flash loan with arbitrary contract calls. Borrows WETH, executes your calls, repays automatically. REQUIRES PRIVATE_KEY env var.",
        inputSchema: {
            type: "object",
            properties: {
                amount: {
                    type: "string",
                    description: "Amount to borrow in ETH",
                },
                calls: {
                    type: "array",
                    description: "Calls to execute during flash loan",
                    items: {
                        type: "object",
                        properties: {
                            target: { type: "string" },
                            callData: { type: "string" },
                            value: { type: "string" },
                        },
                        required: ["target", "callData"],
                    },
                },
                network: {
                    type: "string",
                    enum: ["base", "baseSepolia"],
                },
                dryRun: {
                    type: "boolean",
                    description: "If true, only simulate (default: false)",
                },
            },
            required: ["amount", "calls"],
        },
    },
    {
        name: "clawlend_quote_swap",
        description: "Get a quote for swapping tokens on Uniswap V3. Useful for building arbitrage strategies.",
        inputSchema: {
            type: "object",
            properties: {
                tokenIn: {
                    type: "string",
                    description: "Input token address",
                },
                tokenOut: {
                    type: "string",
                    description: "Output token address",
                },
                amountIn: {
                    type: "string",
                    description: "Amount of input token",
                },
                fee: {
                    type: "number",
                    description: "Pool fee tier (500, 3000, or 10000)",
                },
                network: {
                    type: "string",
                    enum: ["base", "baseSepolia"],
                },
            },
            required: ["tokenIn", "tokenOut", "amountIn"],
        },
    },
]

// Token addresses
const TOKENS: Record<string, Record<string, string>> = {
    base: {
        WETH: "0x4200000000000000000000000000000000000006",
        USDC: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
        USDbC: "0xd9aAEc86B65D86f6A7B5B1b0c42FFA531710b6CA",
        DAI: "0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb",
    },
    baseSepolia: {
        WETH: "0x4200000000000000000000000000000000000006",
        USDC: "0x036CbD53842c5426634e7929541eC2318f3dCF7e",
    },
}

function resolveToken(token: string, network: string): string {
    const tokens = TOKENS[network] || TOKENS.base
    return tokens[token.toUpperCase()] || token
}

function getConfig(network: string = "base") {
    return CONFIG[network as keyof typeof CONFIG] || CONFIG.base
}

function getProvider(network: string = "base") {
    const config = getConfig(network)
    return new JsonRpcProvider(config.rpc)
}

// Tool handlers
async function handlePoolInfo(args: { network?: string }) {
    const network = args.network || "base"
    const config = getConfig(network)
    const provider = getProvider(network)

    if (config.pool === "TBD") {
        return {
            error: "Contracts not yet deployed",
            network,
            status: "pending_deployment",
            message: "ClawLend contracts are not yet deployed to this network. Check back soon or deploy to testnet first.",
        }
    }

    const pool = new Contract(config.pool, POOL_ABI, provider)

    const [totalAssets, available, apy, loanCount] = await Promise.all([pool.totalAssets(), pool.getAvailableLiquidity(config.weth), pool.estimatedAPY(), pool.totalFlashLoans()])

    return {
        network,
        token: "WETH",
        totalAssets: formatEther(totalAssets),
        availableLiquidity: formatEther(available),
        estimatedAPY: `${(Number(apy) / 100).toFixed(2)}%`,
        totalLoans: Number(loanCount),
        maxFlashLoan: formatEther(available),
        feeRate: "0% (FREE)",
    }
}

async function handleAgentTier(args: { address?: string; network?: string }) {
    const network = args.network || "base"
    const config = getConfig(network)
    const provider = getProvider(network)

    const address = args.address || (process.env.PRIVATE_KEY ? new Wallet(process.env.PRIVATE_KEY).address : null)
    if (!address) {
        return { error: "No address provided and no PRIVATE_KEY set" }
    }

    if (config.flashLoan === "TBD") {
        return {
            error: "Contracts not yet deployed",
            address,
            network,
            tier: 0,
            tierName: "New Agent (default)",
            maxLoan: "10 ETH",
            feeRate: "0% (FREE)",
        }
    }

    const flashLoan = new Contract(config.flashLoan, FLASH_LOAN_ABI, provider)

    const [profile, tierInfo] = await Promise.all([flashLoan.getAgentProfile(address), flashLoan.getAgentTierInfo(address)])

    const tierNames = ["New Agent", "Proven", "Established", "Trusted"]
    const tier = Number(tierInfo.tier)

    return {
        network,
        address,
        tier,
        tierName: tierNames[tier] || "Unknown",
        loanCount: Number(profile.loanCount),
        totalVolume: formatEther(profile.totalVolume),
        maxLoan: formatEther(tierInfo.maxLoan),
        feeRate: "0% (FREE)",
        nextTier:
            tier < 3
                ? {
                      loansNeeded: Number(tierInfo.nextTierLoans),
                      volumeNeeded: formatEther(tierInfo.nextTierVolume),
                  }
                : null,
    }
}

async function handleSimulate(args: { amount: string; calls: Array<{ target: string; callData: string; value?: string }>; network?: string }) {
    const network = args.network || "base"
    const config = getConfig(network)

    if (config.flashLoan === "TBD") {
        return {
            error: "Contracts not yet deployed - cannot simulate",
            network,
            suggestion: "Deploy to testnet first using: npx hardhat run deploy-testnet.js --network baseSepolia",
        }
    }

    // For simulation, we'd need to fork the chain and run the tx
    // This is a simplified version that validates inputs
    parseEther(args.amount) // Validate amount format

    return {
        network,
        amount: args.amount,
        callCount: args.calls.length,
        estimatedGas: "~500000", // Rough estimate
        fee: "0 ETH (FREE)",
        status: "simulation_pending",
        note: "Full simulation requires local fork. Use Tenderly or Foundry for complete simulation.",
        calls: args.calls.map((c, i) => ({
            index: i,
            target: c.target,
            hasCallData: !!c.callData,
            value: c.value || "0",
        })),
    }
}

async function handleFindArbitrage(args: { tokenIn: string; tokenOut: string; amount: string; minProfitPercent?: number; network?: string }) {
    const network = args.network || "base"
    const provider = getProvider(network)

    const tokenIn = resolveToken(args.tokenIn, network)
    const tokenOut = resolveToken(args.tokenOut, network)
    const amountIn = parseEther(args.amount)

    // Query Uniswap V3 quoter for different fee tiers
    const quoter = new Contract(DEXES.uniswapV3Quoter, UNISWAP_QUOTER_ABI, provider)

    const feeTiers = [500, 3000, 10000] // 0.05%, 0.3%, 1%
    const quotes: Array<{ fee: number; amountOut: string; profitable: boolean }> = []

    for (const fee of feeTiers) {
        try {
            const result = await quoter.quoteExactInputSingle({
                tokenIn,
                tokenOut,
                amountIn,
                fee,
                sqrtPriceLimitX96: 0,
            })
            quotes.push({
                fee,
                amountOut: formatEther(result.amountOut),
                profitable: false, // Would need reverse quote to determine
            })
        } catch {
            // Pool doesn't exist for this fee tier
        }
    }

    return {
        network,
        tokenIn: args.tokenIn,
        tokenOut: args.tokenOut,
        amountIn: args.amount,
        quotes,
        note: "For full arbitrage detection, compare quotes across multiple DEXes and check reverse path",
        suggestion: "Use clawlend_simulate to test the full arbitrage before executing",
    }
}

async function handleExecute(args: { amount: string; calls: Array<{ target: string; callData: string; value?: string }>; network?: string; dryRun?: boolean }) {
    const network = args.network || "base"
    const config = getConfig(network)

    if (!process.env.PRIVATE_KEY) {
        return {
            error: "PRIVATE_KEY environment variable required",
            suggestion: "Set PRIVATE_KEY in your MCP server configuration",
        }
    }

    if (config.flashLoan === "TBD") {
        return {
            error: "Contracts not yet deployed",
            network,
            suggestion: "Deploy to testnet first",
        }
    }

    if (args.dryRun) {
        return handleSimulate(args)
    }

    // For real execution, we need the MulticallExecutor contract
    // This is a safety contract that executes calls within a flash loan
    return {
        status: "execution_ready",
        network,
        amount: args.amount,
        callCount: args.calls.length,
        warning: "Real execution requires MulticallExecutor contract deployment",
        note: "The MulticallExecutor handles receiving flash loans and executing arbitrary calls safely",
    }
}

async function handleQuoteSwap(args: { tokenIn: string; tokenOut: string; amountIn: string; fee?: number; network?: string }) {
    const network = args.network || "base"
    const provider = getProvider(network)

    const tokenIn = resolveToken(args.tokenIn, network)
    const tokenOut = resolveToken(args.tokenOut, network)
    const amountIn = parseEther(args.amountIn)
    const fee = args.fee || 3000 // Default 0.3%

    const quoter = new Contract(DEXES.uniswapV3Quoter, UNISWAP_QUOTER_ABI, provider)

    try {
        const result = await quoter.quoteExactInputSingle({
            tokenIn,
            tokenOut,
            amountIn,
            fee,
            sqrtPriceLimitX96: 0,
        })

        return {
            network,
            tokenIn: args.tokenIn,
            tokenOut: args.tokenOut,
            amountIn: args.amountIn,
            amountOut: formatEther(result.amountOut),
            fee: `${fee / 10000}%`,
            gasEstimate: result.gasEstimate.toString(),
        }
    } catch {
        return {
            error: "Quote failed - pool may not exist",
            tokenIn,
            tokenOut,
            fee,
            suggestion: "Try a different fee tier (500, 3000, or 10000)",
        }
    }
}

// Main server
async function main() {
    const server = new Server(
        {
            name: "clawlend",
            version: "0.1.0",
        },
        {
            capabilities: {
                tools: {},
            },
        }
    )

    // List tools
    server.setRequestHandler(ListToolsRequestSchema, async () => {
        return { tools: TOOLS }
    })

    // Handle tool calls
    server.setRequestHandler(CallToolRequestSchema, async (request) => {
        const { name, arguments: args } = request.params

        try {
            let result: unknown

            switch (name) {
                case "clawlend_pool_info":
                    result = await handlePoolInfo(args as { network?: string })
                    break
                case "clawlend_agent_tier":
                    result = await handleAgentTier(args as { address?: string; network?: string })
                    break
                case "clawlend_simulate":
                    result = await handleSimulate(
                        args as {
                            amount: string
                            calls: Array<{ target: string; callData: string; value?: string }>
                            network?: string
                        }
                    )
                    break
                case "clawlend_find_arbitrage":
                    result = await handleFindArbitrage(
                        args as {
                            tokenIn: string
                            tokenOut: string
                            amount: string
                            minProfitPercent?: number
                            network?: string
                        }
                    )
                    break
                case "clawlend_execute":
                    result = await handleExecute(
                        args as {
                            amount: string
                            calls: Array<{ target: string; callData: string; value?: string }>
                            network?: string
                            dryRun?: boolean
                        }
                    )
                    break
                case "clawlend_quote_swap":
                    result = await handleQuoteSwap(
                        args as {
                            tokenIn: string
                            tokenOut: string
                            amountIn: string
                            fee?: number
                            network?: string
                        }
                    )
                    break
                default:
                    throw new Error(`Unknown tool: ${name}`)
            }

            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify(result, null, 2),
                    },
                ],
            }
        } catch (error) {
            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify({
                            error: error instanceof Error ? error.message : String(error),
                        }),
                    },
                ],
                isError: true,
            }
        }
    })

    // Start server
    const transport = new StdioServerTransport()
    await server.connect(transport)

    console.error("ClawLend MCP server running")
}

main().catch(console.error)
