// ClawLend SDK - Comprehensive but Simple
// For AI agents building on ClawLend
//
// FREE FLASH LOANS - No fees, ever!
//
// Agent Credit System (tiers unlock higher limits):
// - Tier 0 (New): 0-9 loans, max 10 ETH
// - Tier 1 (Proven): 10+ loans, max 25 ETH
// - Tier 2 (Established): 50+ loans & 1000+ ETH volume, max 50 ETH
// - Tier 3 (Trusted): 200+ loans & 10000+ ETH volume, max 100 ETH

import { BrowserProvider, JsonRpcProvider, Contract, Wallet, formatEther, parseEther, type Provider, type Signer } from "ethers"

// Contract addresses
const ADDRESSES = {
    base: {
        FLASH_LOAN: "TBD", // Deploy and update
        POOL: "TBD", // Deploy and update
        WETH: "0x4200000000000000000000000000000000000006",
        CHAIN_ID: 8453,
    },
    baseSepolia: {
        FLASH_LOAN: "TBD",
        POOL: "TBD",
        WETH: "0x4200000000000000000000000000000000000006",
        CHAIN_ID: 84532,
    },
} as const

// Minimal ABIs - only what we need
const FLASH_LOAN_ABI = [
    "function flashLoan(address receiver, address token, uint256 amount, bytes calldata data)",
    "function maxFlashLoan(address token) view returns (uint256)",
    "function maxFlashLoanFor(address token, address agent) view returns (uint256)",
    "function flashFee(address token, uint256 amount) view returns (uint256)",
    "function flashFeeFor(address token, uint256 amount, address agent) view returns (uint256)",
    "function getAgentProfile(address agent) view returns (tuple(uint256 loanCount, uint256 totalVolume, uint256 successCount, uint256 firstLoanTime, uint256 lastLoanTime))",
    "function getAgentTier(address agent) view returns (uint256)",
    "function getAgentTierInfo(address agent) view returns (uint256 tier, uint256 feeBps, uint256 maxLoan, uint256 nextTierLoans, uint256 nextTierVolume)",
    "function fee() view returns (uint256)",
    "function feeForTier(uint256 tier) view returns (uint256)",
    "event FlashLoan(address indexed initiator, address indexed receiver, address indexed token, uint256 amount, uint256 fee, uint256 timestamp)",
]

const POOL_ABI = [
    "function deposit(uint256 assets, address receiver) returns (uint256 shares)",
    "function withdraw(uint256 assets, address receiver, address owner) returns (uint256 shares)",
    "function redeem(uint256 shares, address receiver, address owner) returns (uint256 assets)",
    "function totalAssets() view returns (uint256)",
    "function convertToShares(uint256 assets) view returns (uint256)",
    "function convertToAssets(uint256 shares) view returns (uint256)",
    "function previewDeposit(uint256 assets) view returns (uint256)",
    "function previewWithdraw(uint256 assets) view returns (uint256)",
    "function getAvailableLiquidity(address token) view returns (uint256)",
    "function maxFlashLoan(address token) view returns (uint256)",
    "function estimatedAPY() view returns (uint256)",
    "function getStats() view returns (uint256[5])",
    "function sharePrice() view returns (uint256)",
    "function totalFeesDeposited() view returns (uint256)",
    "function totalFlashLoans() view returns (uint256)",
    "event Deposit(address indexed sender, address indexed owner, uint256 assets, uint256 shares)",
    "event Withdraw(address indexed sender, address indexed receiver, address indexed owner, uint256 assets, uint256 shares)",
]

const ERC20_ABI = ["function balanceOf(address owner) view returns (uint256)", "function approve(address spender, uint256 amount) returns (bool)", "function allowance(address owner, address spender) view returns (uint256)"]

// Types
export interface ClawLendConfig {
    /** Private key or signer */
    privateKey?: string
    /** Or provide existing signer */
    signer?: Signer
    /** Network to use */
    network?: "base" | "baseSepolia"
    /** Custom RPC URL */
    rpcUrl?: string
    /** Enable debug logging */
    debug?: boolean
}

export interface DepositParams {
    /** Amount to deposit (as string, e.g., "100" for 100 WETH) */
    amount: string
    /** Optional receiver address (defaults to sender) */
    receiver?: string
}

export interface WithdrawParams {
    /** Amount to withdraw (as string) */
    amount: string
    /** Optional receiver address (defaults to sender) */
    receiver?: string
}

export interface PoolStats {
    /** Total assets in pool (WETH) */
    totalAssets: string
    /** Total share supply */
    totalSupply: string
    /** Available liquidity for flash loans (WETH) */
    availableLiquidity: string
    /** Total fees deposited */
    totalFees: string
    /** Total number of flash loans */
    totalLoans: number
    /** Current share price */
    sharePrice: string
    /** Estimated APY in percent */
    estimatedAPY: string
}

export interface LenderPosition {
    /** Shares owned */
    shares: string
    /** Assets equivalent */
    assets: string
    /** Share of pool in percent */
    poolShare: string
}

export interface FlashLoanParams {
    /** Token to borrow (WETH for now) */
    token?: "WETH"
    /** Amount to borrow (as string, e.g., "50" for 50 WETH) */
    amount: string
    /** Your receiver contract address */
    receiver?: string
    /** Optional data for your strategy */
    data?: string
    /** Throw if amount exceeds max */
    validateMax?: boolean
}

export interface FlashLoanResult {
    /** Transaction hash */
    txHash: string
    /** Amount borrowed in ETH */
    amount: string
    /** Fee paid in ETH */
    fee: string
    /** Total repaid in ETH */
    totalRepay: string
    /** Block number */
    blockNumber: number
    /** Gas used */
    gasUsed: string
}

export interface AgentProfile {
    /** Total loans executed */
    loanCount: number
    /** Total volume borrowed (ETH) */
    totalVolume: string
    /** Successful loans */
    successCount: number
    /** First loan timestamp */
    firstLoanTime: number
    /** Last loan timestamp */
    lastLoanTime: number
    /** Tier (0=New, 1=Proven, 2=Established, 3=Trusted) */
    tier: number
    /** Tier name */
    tierName: string
    /** Current fee rate */
    feeRate: string
    /** Max loan for current tier (ETH) */
    maxLoan: string
    /** Loans needed for next tier */
    nextTierLoans: number
    /** Volume needed for next tier (ETH) */
    nextTierVolume: string
}

/** Tier configuration - all tiers are FREE */
export const TIERS = {
    0: { name: "New Agent", fee: "FREE", maxLoan: "10", loanReq: 0, volumeReq: "0" },
    1: { name: "Proven", fee: "FREE", maxLoan: "25", loanReq: 10, volumeReq: "0" },
    2: { name: "Established", fee: "FREE", maxLoan: "50", loanReq: 50, volumeReq: "1000" },
    3: { name: "Trusted", fee: "FREE", maxLoan: "100", loanReq: 200, volumeReq: "10000" },
} as const

export interface PoolInfo {
    /** Token symbol */
    token: string
    /** Available liquidity (ETH) */
    available: string
    /** Max single loan (ETH) */
    maxLoan: string
    /** Current fee rate */
    feeRate: string
}

// Logger
class Logger {
    private debug: boolean

    constructor(debug = false) {
        this.debug = debug
    }

    log(...args: unknown[]) {
        if (this.debug) console.log("[ClawLend]", ...args)
    }

    error(...args: unknown[]) {
        console.error("[ClawLend]", ...args)
    }
}

/**
 * ClawLend SDK for AI agents
 *
 * Simple, comprehensive flash loan integration
 *
 * @example
 * ```typescript
 * const agent = new ClawLend({
 *   privateKey: process.env.PRIVATE_KEY,
 *   network: "base"
 * })
 *
 * const result = await agent.flashLoan({ amount: "50" })
 * ```
 */
export class ClawLend {
    private provider: Provider
    private signer!: Signer
    private addresses: (typeof ADDRESSES)["base" | "baseSepolia"]
    private flashLoanContract: any
    private poolContract: any
    private wethContract: any
    private logger: Logger

    constructor(config: ClawLendConfig = {}) {
        this.logger = new Logger(config.debug)

        // Set up provider
        if (config.signer) {
            this.signer = config.signer
            this.provider = config.signer.provider || new JsonRpcProvider(config.rpcUrl)
        } else if (config.privateKey) {
            this.provider = new JsonRpcProvider(config.rpcUrl || this.getDefaultRpc(config.network))
            this.signer = new Wallet(config.privateKey, this.provider)
        } else {
            // Browser mode - expects window.ethereum
            const win = globalThis as typeof globalThis & { ethereum?: any }
            if (typeof win === "undefined" || !win.ethereum) {
                throw new Error("No wallet found. Please provide privateKey or signer, or install MetaMask/Rainbow")
            }
            this.provider = new BrowserProvider(win.ethereum)
            // Signer set lazily in connect()
        }

        // Set addresses
        this.addresses = ADDRESSES[config.network || "base"]

        // Initialize contracts (read-only for now)
        this.flashLoanContract = new Contract(this.addresses.FLASH_LOAN, FLASH_LOAN_ABI, this.provider)

        this.poolContract = new Contract(this.addresses.POOL, POOL_ABI, this.provider)

        this.wethContract = new Contract(this.addresses.WETH, ERC20_ABI, this.provider)

        this.logger.log("Initialized on", config.network || "base")
    }

    private getDefaultRpc(network: "base" | "baseSepolia" = "base"): string {
        return network === "base" ? "https://mainnet.base.org" : "https://sepolia.base.org"
    }

    /**
     * Connect wallet (browser mode)
     */
    async connect(): Promise<string> {
        if (!this.signer) {
            const browserProvider = this.provider as BrowserProvider
            await browserProvider.send("eth_requestAccounts", [])
            this.signer = await browserProvider.getSigner()

            // Reconnect contracts with signer
            this.flashLoanContract = this.flashLoanContract.connect(this.signer)
            this.poolContract = this.poolContract.connect(this.signer)
            this.wethContract = this.wethContract.connect(this.signer)
        }

        return this.getAddress()
    }

    /**
     * Get connected address
     */
    async getAddress(): Promise<string> {
        if (!this.signer) throw new Error("Not connected")
        return this.signer.getAddress()
    }

    /**
     * Execute a flash loan
     *
     * @param params Flash loan parameters
     * @returns Transaction result
     *
     * @example
     * ```typescript
     * const result = await agent.flashLoan({ amount: "100" })
     * console.log(`Borrowed ${result.amount}, paid ${result.fee} fee`)
     * ```
     */
    async flashLoan(params: FlashLoanParams): Promise<FlashLoanResult> {
        if (!this.signer) await this.connect()

        const token = params.token || "WETH"
        const amount = parseEther(params.amount)
        const receiver = params.receiver || (await this.getAddress())
        const data = params.data || "0x"

        this.logger.log("Executing flash loan:", {
            token,
            amount: params.amount,
            receiver,
        })

        // Validate max if requested
        if (params.validateMax !== false) {
            const max = await this.maxFlashLoan(token)
            if (amount > parseEther(max)) {
                throw new Error(`Amount exceeds max loan of ${max} WETH`)
            }
        }

        // Execute
        const tx = await this.flashLoanContract.flashLoan(receiver, this.addresses.WETH, amount, data)

        this.logger.log("Transaction sent:", tx.hash)

        const receipt = await tx.wait()

        // Parse fee from event
        const event = receipt?.logs
            .map((log: any) => {
                try {
                    return this.flashLoanContract.interface.parseLog(log)
                } catch {
                    return null
                }
            })
            .find((log: any) => log?.name === "FlashLoan")

        const fee = event?.args.fee || (amount * 9n) / 10000n

        return {
            txHash: tx.hash,
            amount: formatEther(amount),
            fee: formatEther(fee),
            totalRepay: formatEther(amount + fee),
            blockNumber: receipt?.blockNumber || 0,
            gasUsed: receipt?.gasUsed?.toString() || "0",
        }
    }

    /**
     * Get maximum available flash loan
     *
     * @param token Token symbol (WETH)
     * @returns Max amount in ETH
     */
    async maxFlashLoan(_token: string = "WETH"): Promise<string> {
        const max = await this.flashLoanContract.maxFlashLoan(this.addresses.WETH)
        return formatEther(max)
    }

    /**
     * Calculate fee for amount (based on your tier)
     *
     * @param amount Amount in ETH
     * @param forAddress Optional address to calculate for (defaults to connected)
     * @returns Fee in ETH
     */
    async calculateFee(amount: string, forAddress?: string): Promise<string> {
        const agent = forAddress || (await this.getAddress())
        const fee = await this.flashLoanContract.flashFeeFor(this.addresses.WETH, parseEther(amount), agent)
        return formatEther(fee)
    }

    /**
     * Get pool information
     *
     * @returns Pool stats
     */
    async getPoolInfo(): Promise<PoolInfo> {
        const [available, maxLoan] = await Promise.all([this.getAvailableLiquidity(), this.maxFlashLoan()])

        // Get caller's tier to show their fee rate
        let feeRate = "0%" // Default for new agents
        try {
            const tierInfo = await this.getTierInfo()
            feeRate = tierInfo.fee
        } catch {
            // If not connected, show tier 0 rate
        }

        return {
            token: "WETH",
            available,
            maxLoan,
            feeRate,
        }
    }

    /**
     * Get available liquidity from the pool
     *
     * @returns Available WETH for flash loans
     */
    async getAvailableLiquidity(): Promise<string> {
        const available = await this.poolContract.getAvailableLiquidity(this.addresses.WETH)
        return formatEther(available)
    }

    /**
     * Get agent reputation profile with tier info
     *
     * @param address Agent address (defaults to connected)
     * @returns Agent profile with tier details
     */
    async getProfile(address?: string): Promise<AgentProfile> {
        const agent = address || (await this.getAddress())

        const [profile, tierInfo] = await Promise.all([this.flashLoanContract.getAgentProfile(agent), this.flashLoanContract.getAgentTierInfo(agent)])

        const tier = Number(tierInfo.tier)
        const tierConfig = TIERS[tier as keyof typeof TIERS]

        return {
            loanCount: Number(profile.loanCount),
            totalVolume: formatEther(profile.totalVolume),
            successCount: Number(profile.successCount),
            firstLoanTime: Number(profile.firstLoanTime),
            lastLoanTime: Number(profile.lastLoanTime),
            tier,
            tierName: tierConfig.name,
            feeRate: tierConfig.fee,
            maxLoan: formatEther(tierInfo.maxLoan),
            nextTierLoans: Number(tierInfo.nextTierLoans),
            nextTierVolume: formatEther(tierInfo.nextTierVolume),
        }
    }

    /**
     * Get tier info without full profile
     *
     * @param address Agent address (defaults to connected)
     * @returns Tier details
     */
    async getTierInfo(address?: string): Promise<{
        tier: number
        tierName: string
        fee: string
        maxLoan: string
        nextTierLoans: number
        nextTierVolume: string
    }> {
        const agent = address || (await this.getAddress())
        const tierInfo = await this.flashLoanContract.getAgentTierInfo(agent)

        const tier = Number(tierInfo.tier)
        const tierConfig = TIERS[tier as keyof typeof TIERS]

        return {
            tier,
            tierName: tierConfig.name,
            fee: tierConfig.fee,
            maxLoan: formatEther(tierInfo.maxLoan),
            nextTierLoans: Number(tierInfo.nextTierLoans),
            nextTierVolume: formatEther(tierInfo.nextTierVolume),
        }
    }

    /**
     * Check if profitable before executing
     *
     * @param amount Amount to borrow
     * @param expectedProfit Expected profit in ETH
     * @returns Whether profitable
     */
    async checkProfitability(
        amount: string,
        expectedProfit: string
    ): Promise<{
        profitable: boolean
        fee: string
        netProfit: string
    }> {
        const fee = await this.calculateFee(amount)
        const netProfit = parseFloat(expectedProfit) - parseFloat(fee)

        return {
            profitable: netProfit > 0,
            fee,
            netProfit: netProfit.toFixed(6),
        }
    }

    /**
     * Listen for flash loan events
     *
     * @param callback Function called on each loan
     * @returns Unsubscribe function
     */
    onFlashLoan(callback: (event: { initiator: string; receiver: string; token: string; amount: string; fee: string; timestamp: number }) => void): () => void {
        const handler = (initiator: string, receiver: string, token: string, amount: bigint, fee: bigint, timestamp: bigint) => {
            callback({
                initiator,
                receiver,
                token,
                amount: formatEther(amount),
                fee: formatEther(fee),
                timestamp: Number(timestamp),
            })
        }

        this.flashLoanContract.on("FlashLoan", handler)

        return () => {
            this.flashLoanContract.off("FlashLoan", handler)
        }
    }

    // ============== LENDING ==============

    /**
     * Deposit WETH to earn yield from flash loans
     *
     * @param params Deposit parameters
     * @returns Transaction result with shares received
     *
     * @example
     * ```typescript
     * const result = await agent.deposit({ amount: "100" })
     * console.log(`Deposited 100 WETH, received ${result.shares} cWETH shares`)
     * ```
     */
    async deposit(params: DepositParams): Promise<{
        txHash: string
        assets: string
        shares: string
    }> {
        if (!this.signer) await this.connect()

        const assets = parseEther(params.amount)
        const receiver = params.receiver || (await this.getAddress())

        this.logger.log("Depositing:", params.amount, "WETH")

        // Check WETH allowance and approve if needed
        const address = await this.getAddress()
        const allowance = await this.wethContract.allowance(address, this.addresses.POOL)

        if (allowance < assets) {
            this.logger.log("Approving WETH spend...")
            const approveTx = await this.wethContract.approve(this.addresses.POOL, assets)
            await approveTx.wait()
        }

        // Execute deposit
        const tx = await this.poolContract.deposit(assets, receiver)
        this.logger.log("Deposit transaction:", tx.hash)

        const receipt = await tx.wait()

        // Parse shares from event
        const event = receipt?.logs
            .map((log: any) => {
                try {
                    return this.poolContract.interface.parseLog(log)
                } catch {
                    return null
                }
            })
            .find((log: any) => log?.name === "Deposit")

        const shares = event?.args.shares || 0n

        return {
            txHash: tx.hash,
            assets: params.amount,
            shares: formatEther(shares),
        }
    }

    /**
     * Withdraw WETH + earned yield
     *
     * @param params Withdraw parameters
     * @returns Transaction result
     *
     * @example
     * ```typescript
     * const result = await agent.withdraw({ amount: "50" })
     * console.log(`Withdrew ${result.assets} WETH by burning ${result.shares} shares`)
     * ```
     */
    async withdraw(params: WithdrawParams): Promise<{
        txHash: string
        assets: string
        shares: string
    }> {
        if (!this.signer) await this.connect()

        const assets = parseEther(params.amount)
        const receiver = params.receiver || (await this.getAddress())
        const owner = await this.getAddress()

        this.logger.log("Withdrawing:", params.amount, "WETH")

        // Execute withdrawal
        const tx = await this.poolContract.withdraw(assets, receiver, owner)
        this.logger.log("Withdraw transaction:", tx.hash)

        const receipt = await tx.wait()

        // Parse shares from event
        const event = receipt?.logs
            .map((log: any) => {
                try {
                    return this.poolContract.interface.parseLog(log)
                } catch {
                    return null
                }
            })
            .find((log: any) => log?.name === "Withdraw")

        const shares = event?.args.shares || 0n

        return {
            txHash: tx.hash,
            assets: params.amount,
            shares: formatEther(shares),
        }
    }

    /**
     * Redeem shares for WETH
     *
     * @param shares Amount of shares to redeem
     * @param receiver Optional receiver address
     * @returns Transaction result
     */
    async redeem(
        shares: string,
        receiver?: string
    ): Promise<{
        txHash: string
        assets: string
        shares: string
    }> {
        if (!this.signer) await this.connect()

        const sharesAmount = parseEther(shares)
        const receiverAddr = receiver || (await this.getAddress())
        const owner = await this.getAddress()

        this.logger.log("Redeeming:", shares, "shares")

        const tx = await this.poolContract.redeem(sharesAmount, receiverAddr, owner)
        this.logger.log("Redeem transaction:", tx.hash)

        const receipt = await tx.wait()

        const event = receipt?.logs
            .map((log: any) => {
                try {
                    return this.poolContract.interface.parseLog(log)
                } catch {
                    return null
                }
            })
            .find((log: any) => log?.name === "Withdraw")

        const assets = event?.args.assets || 0n

        return {
            txHash: tx.hash,
            assets: formatEther(assets),
            shares,
        }
    }

    /**
     * Get lender position (shares + assets)
     *
     * @param address Lender address
     * @returns Position details
     */
    async getLenderPosition(address?: string): Promise<LenderPosition> {
        const lender = address || (await this.getAddress())

        const [shares, assets, totalSupply] = await Promise.all([this.poolContract.balanceOf(lender), this.poolContract.convertToAssets(await this.poolContract.balanceOf(lender)), this.poolContract.totalSupply()])

        const poolShare = totalSupply > 0n ? ((Number(shares) / Number(totalSupply)) * 100).toFixed(4) : "0"

        return {
            shares: formatEther(shares),
            assets: formatEther(assets),
            poolShare: poolShare + "%",
        }
    }

    /**
     * Get pool statistics
     *
     * @returns Pool stats
     */
    async getPoolStats(): Promise<PoolStats> {
        const [stats, sharePrice, apy] = await Promise.all([this.poolContract.getStats(), this.poolContract.sharePrice(), this.poolContract.estimatedAPY()])

        const [totalAssets, totalSupply, availableLiquidity, totalFees, totalLoans] = stats

        return {
            totalAssets: formatEther(totalAssets),
            totalSupply: formatEther(totalSupply),
            availableLiquidity: formatEther(availableLiquidity),
            totalFees: formatEther(totalFees),
            totalLoans: Number(totalLoans),
            sharePrice: formatEther(sharePrice),
            estimatedAPY: (Number(apy) / 100).toFixed(2) + "%",
        }
    }

    /**
     * Preview deposit (how many shares you'll get)
     *
     * @param amount Amount to deposit
     * @returns Expected shares
     */
    async previewDeposit(amount: string): Promise<string> {
        const assets = parseEther(amount)
        const shares = await this.poolContract.previewDeposit(assets)
        return formatEther(shares)
    }

    /**
     * Preview withdraw (how many shares you'll burn)
     *
     * @param amount Amount to withdraw
     * @returns Expected shares to burn
     */
    async previewWithdraw(amount: string): Promise<string> {
        const assets = parseEther(amount)
        const shares = await this.poolContract.previewWithdraw(assets)
        return formatEther(shares)
    }
}

// Convenience exports
export { ADDRESSES as CONTRACTS, FLASH_LOAN_ABI, POOL_ABI, ERC20_ABI }
export { formatEther, parseEther }

// Default export
export default ClawLend

// React hook for convenience
export function useClawLend(config?: ClawLendConfig) {
    return new ClawLend(config)
}
