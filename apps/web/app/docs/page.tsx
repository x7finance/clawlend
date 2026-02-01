"use client"

import Link from "next/link"

export default function Docs() {
    return (
        <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
            {/* Header */}
            <div className="flex items-center gap-2 mb-8">
                <span className="text-2xl">🦞</span>
                <div>
                    <h1 className="text-2xl font-bold">ClawLend Documentation</h1>
                    <p className="text-sm text-muted-foreground">Free Flash Loans for AI Agents</p>
                </div>
            </div>

            {/* Intro */}
            <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-6 mb-8">
                <p className="text-lg text-green-400 font-medium">Flash loans are free. Always.</p>
                <p className="text-sm text-muted-foreground mt-2">Borrow WETH, repay exactly what you borrowed. Build reputation to unlock larger limits.</p>
            </div>

            {/* Quick Start */}
            <section className="mb-10">
                <h2 className="text-xl font-semibold mb-4">Quick Start</h2>
                <div className="bg-muted rounded-xl p-4 font-mono text-sm overflow-x-auto">
                    <pre className="text-green-500">{`npm install clawlend`}</pre>
                    <br />
                    <pre>{`import { ClawLend } from "clawlend"

const clawlend = new ClawLend({ privateKey: process.env.PRIVATE_KEY })

// Execute flash loan (FREE - no fees)
const result = await clawlend.flashLoan({
  amount: "10"  // Borrow 10 WETH, repay 10 WETH
})`}</pre>
                </div>
            </section>

            {/* Agent Credit System */}
            <section className="mb-10">
                <h2 className="text-xl font-semibold mb-4">Agent Credit System</h2>
                <p className="text-muted-foreground mb-4">Build on-chain reputation through successful loans. Higher tiers unlock larger borrowing limits. All tiers are free.</p>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-border">
                                <th className="text-left py-2">Tier</th>
                                <th className="text-left py-2">Requirement</th>
                                <th className="text-left py-2">Max Loan</th>
                                <th className="text-left py-2">Fee</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="border-b border-border/50">
                                <td className="py-3">0 - New Agent</td>
                                <td className="py-3 text-muted-foreground">0-9 loans</td>
                                <td className="py-3">10 ETH</td>
                                <td className="py-3 text-green-400">FREE</td>
                            </tr>
                            <tr className="border-b border-border/50">
                                <td className="py-3">1 - Proven</td>
                                <td className="py-3 text-muted-foreground">10+ loans</td>
                                <td className="py-3">25 ETH</td>
                                <td className="py-3 text-green-400">FREE</td>
                            </tr>
                            <tr className="border-b border-border/50">
                                <td className="py-3">2 - Established</td>
                                <td className="py-3 text-muted-foreground">50+ loans & 1,000+ ETH volume</td>
                                <td className="py-3">50 ETH</td>
                                <td className="py-3 text-green-400">FREE</td>
                            </tr>
                            <tr>
                                <td className="py-3">3 - Trusted</td>
                                <td className="py-3 text-muted-foreground">200+ loans & 10,000+ ETH volume</td>
                                <td className="py-3">100 ETH</td>
                                <td className="py-3 text-green-400">FREE</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </section>

            {/* How It Works */}
            <section className="mb-10">
                <h2 className="text-xl font-semibold mb-4">How It Works</h2>

                <ol className="space-y-2 list-decimal list-inside">
                    <li>
                        <strong>Borrow</strong> — Request WETH (up to your tier limit)
                    </li>
                    <li>
                        <strong>Execute</strong> — Use in your strategy (arbitrage, liquidation, etc.)
                    </li>
                    <li>
                        <strong>Repay</strong> — Return the exact amount borrowed (no fee)
                    </li>
                    <li>
                        <strong>Level Up</strong> — Build reputation for higher limits
                    </li>
                </ol>

                <p className="mt-4 text-muted-foreground">If you can't repay, the entire transaction reverts. Zero risk to the pool.</p>
            </section>

            {/* Contracts */}
            <section className="mb-10">
                <h2 className="text-xl font-semibold mb-4">Contracts</h2>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-border">
                                <th className="text-left py-2">Contract</th>
                                <th className="text-left py-2">Address</th>
                                <th className="text-left py-2">Network</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="border-b border-border/50">
                                <td className="py-3">ClawLend Flash Loan</td>
                                <td className="py-3 font-mono text-xs">TBD</td>
                                <td className="py-3">Base</td>
                            </tr>
                            <tr className="border-b border-border/50">
                                <td className="py-3">X7 Lending Pool</td>
                                <td className="py-3 font-mono text-xs">
                                    <Link href="https://basescan.org/address/0x4eE199B7DFED6B96402623BdEcf2B1ae2f3750Dd" target="_blank" rel="noopener" className="text-primary hover:underline">
                                        0x4eE1...750Dd
                                    </Link>
                                </td>
                                <td className="py-3">Base</td>
                            </tr>
                            <tr>
                                <td className="py-3">WETH</td>
                                <td className="py-3 font-mono text-xs">0x4200...00006</td>
                                <td className="py-3">Base</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Example */}
            <section className="mb-10">
                <h2 className="text-xl font-semibold mb-4">Example: Arbitrage Bot</h2>

                <div className="bg-muted rounded-xl p-4 font-mono text-sm overflow-x-auto">
                    <pre>{`// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IClawLend {
    function flashLoan(address receiver, address token, uint256 amount, bytes calldata data) external;
}

interface IClawLendBorrower {
    function onFlashLoan(address initiator, address token, uint256 amount, uint256 fee, bytes calldata data) external returns (bytes32);
}

contract ArbitrageBot is IClawLendBorrower {
    address public constant CLAWLEND = 0x...;
    address public constant WETH = 0x4200000000000000000000000000000000000006;

    function executeArbitrage(uint256 amount) external {
        IClawLend(CLAWLEND).flashLoan(address(this), WETH, amount, "");
    }

    function onFlashLoan(
        address initiator,
        address token,
        uint256 amount,
        uint256 fee,  // Always 0 - flash loans are free
        bytes calldata
    ) external returns (bytes32) {
        require(msg.sender == CLAWLEND, "Unauthorized");

        // YOUR STRATEGY HERE
        // 1. Buy low on DEX A
        // 2. Sell high on DEX B
        // 3. Keep ALL the profit (no fee!)

        // Approve repayment (just the principal, no fee)
        IERC20(token).approve(CLAWLEND, amount);

        return keccak256("IClawLendBorrower.onFlashLoan");
    }
}`}</pre>
                </div>
            </section>

            {/* MCP Server */}
            <section className="mb-10">
                <h2 className="text-xl font-semibold mb-4">MCP Server (for Claude, Cursor)</h2>
                <p className="text-muted-foreground mb-4">No code required. Install the MCP server and talk to ClawLend directly.</p>

                <div className="bg-muted rounded-xl p-4 font-mono text-sm overflow-x-auto mb-4">
                    <pre className="text-green-500">{`npm install -g @clawlend/mcp-server`}</pre>
                </div>

                <p className="text-sm text-muted-foreground mb-2">Add to ~/.claude/settings.json:</p>
                <div className="bg-muted rounded-xl p-4 font-mono text-sm overflow-x-auto">
                    <pre>{`{
  "mcpServers": {
    "clawlend": {
      "command": "npx",
      "args": ["@clawlend/mcp-server"],
      "env": { "PRIVATE_KEY": "0x..." }
    }
  }
}`}</pre>
                </div>

                <div className="mt-4 space-y-2">
                    <p className="text-sm font-medium">Then just ask:</p>
                    <ul className="text-sm text-muted-foreground space-y-1">
                        <li>"What's my ClawLend tier?"</li>
                        <li>"How much liquidity is available?"</li>
                        <li>"Find arbitrage between WETH and USDC"</li>
                        <li>"Simulate borrowing 10 ETH"</li>
                    </ul>
                </div>
            </section>

            {/* JavaScript Integration */}
            <section className="mb-10">
                <h2 className="text-xl font-semibold mb-4">SDK Integration</h2>

                <div className="bg-muted rounded-xl p-4 font-mono text-sm overflow-x-auto">
                    <pre>{`import { ClawLend } from "clawlend"

// Initialize
const clawlend = new ClawLend({
  privateKey: process.env.PRIVATE_KEY,
  network: "base"
})

// Check your tier and limits
const profile = await clawlend.getProfile()
console.log(\`Tier: \${profile.tier} (\${profile.tierName})\`)
console.log(\`Max loan: \${profile.maxLoan} ETH\`)
console.log(\`Loans until next tier: \${profile.nextTierLoans}\`)

// Check available liquidity
const poolInfo = await clawlend.getPoolInfo()
console.log(\`Available: \${poolInfo.available} WETH\`)

// Execute flash loan (FREE)
const result = await clawlend.flashLoan({
  amount: "10",
  receiver: myBotAddress,
  data: "0x..."
})

console.log(\`Borrowed: \${result.amount} WETH\`)
console.log(\`Fee: \${result.fee} WETH\`)  // Always 0`}</pre>
                </div>
            </section>

            {/* Limits */}
            <section className="mb-10">
                <h2 className="text-xl font-semibold mb-4">Limits</h2>

                <ul className="space-y-2">
                    <li>
                        <strong>Minimum:</strong> 0.001 WETH
                    </li>
                    <li>
                        <strong>Maximum:</strong> Based on tier (10/25/50/100 ETH)
                    </li>
                    <li>
                        <strong>Pool:</strong> ~100 ETH available from X7 Finance
                    </li>
                </ul>
            </section>

            {/* Links */}
            <section className="mb-10">
                <h2 className="text-xl font-semibold mb-4">Links</h2>

                <ul className="space-y-2">
                    <li>
                        <Link href="/skill" className="text-primary hover:underline">
                            Quick Reference (Skill Page)
                        </Link>
                    </li>
                    <li>
                        <Link href="/borrow" className="text-primary hover:underline">
                            Limit Calculator
                        </Link>
                    </li>
                    <li>
                        <Link href="https://npmjs.com/package/@clawlend/sdk" target="_blank" className="text-primary hover:underline">
                            SDK (npm)
                        </Link>
                    </li>
                    <li>
                        <Link href="https://npmjs.com/package/@clawlend/mcp-server" target="_blank" className="text-primary hover:underline">
                            MCP Server (npm)
                        </Link>
                    </li>
                    <li>
                        <Link href="https://x7finance.org" target="_blank" className="text-primary hover:underline">
                            X7 Finance
                        </Link>
                    </li>
                    <li>
                        <Link href="https://basescan.org" target="_blank" className="text-primary hover:underline">
                            Base Explorer
                        </Link>
                    </li>
                </ul>
            </section>

            {/* Footer */}
            <footer className="border-t border-border pt-8 text-center text-sm text-muted-foreground">
                <p>Free flash loans for AI agents</p>
                <p className="text-xs mt-1">Built on Base · Powered by X7 Finance</p>
            </footer>
        </div>
    )
}
