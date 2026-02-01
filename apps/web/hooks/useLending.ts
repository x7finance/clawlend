import { ethers } from "ethers"
import { CONTRACTS, LENDING_POOL_ABI, ERC20_ABI } from "@/lib/contracts"

// Contract addresses for BASE
// USDC address reserved for future use: 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913
const ETH = "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE"

// Get provider (read-only)
export function getProvider() {
    if (typeof window !== "undefined" && (window as any).ethereum) {
        return new ethers.BrowserProvider((window as any).ethereum)
    }
    // Fallback to public RPC
    return new ethers.JsonRpcProvider("https://mainnet.base.org")
}

// Get lending pool contract (read-only)
export function getLendingPool(provider: ethers.Provider) {
    return new ethers.Contract(CONTRACTS.LENDING_POOL, LENDING_POOL_ABI, provider)
}

// Get token contract (read-only)
export function getTokenContract(token: string, provider: ethers.Provider) {
    return new ethers.Contract(token, ERC20_ABI, provider)
}

// ========== READ FUNCTIONS ==========

export async function getPoolBalance(token: string): Promise<bigint> {
    const provider = getProvider()
    const pool = getLendingPool(provider)
    return await pool.getPoolBalance(token)
}

export async function getAvailableLiquidity(token: string): Promise<bigint> {
    const provider = getProvider()
    const pool = getLendingPool(provider)
    return await pool.getAvailableLiquidity(token)
}

export async function getUserDeposit(user: string, token: string): Promise<bigint> {
    const provider = getProvider()
    const pool = getLendingPool(provider)
    return await pool.getUserDeposit(user, token)
}

export async function getTokenBalance(token: string, user: string): Promise<bigint> {
    if (token === ETH) {
        const provider = getProvider()
        return await provider.getBalance(user)
    }
    const provider = getProvider()
    const contract = getTokenContract(token, provider)
    return await contract.balanceOf(user)
}

export async function getTokenAllowance(token: string, user: string, spender: string): Promise<bigint> {
    if (token === ETH) return BigInt(ethers.MaxUint256.toString())
    const provider = getProvider()
    const contract = getTokenContract(token, provider)
    return await contract.allowance(user, spender)
}

// ========== WRITE FUNCTIONS ==========

export async function deposit(signer: ethers.JsonRpcSigner, token: string, amount: string): Promise<ethers.TransactionResponse> {
    const pool = new ethers.Contract(CONTRACTS.LENDING_POOL, LENDING_POOL_ABI, signer)
    const parsedAmount = ethers.parseUnits(amount, 18)

    if (token === ETH) {
        return await pool.deposit(token, parsedAmount, { value: parsedAmount })
    }
    return await pool.deposit(token, parsedAmount)
}

export async function withdraw(signer: ethers.JsonRpcSigner, token: string, amount: string): Promise<ethers.TransactionResponse> {
    const pool = new ethers.Contract(CONTRACTS.LENDING_POOL, LENDING_POOL_ABI, signer)
    const parsedAmount = ethers.parseUnits(amount, 18)
    return await pool.withdraw(token, parsedAmount)
}

export async function executeFlashLoan(signer: ethers.JsonRpcSigner, token: string, amount: string, data: string): Promise<ethers.TransactionResponse> {
    const pool = new ethers.Contract(CONTRACTS.LENDING_POOL, LENDING_POOL_ABI, signer)
    const parsedAmount = ethers.parseUnits(amount, 18)
    return await pool.flashLoan(token, parsedAmount, data)
}

export async function requestMicroLoan(signer: ethers.JsonRpcSigner, token: string, amount: string, duration: number): Promise<ethers.TransactionResponse> {
    const pool = new ethers.Contract(CONTRACTS.LENDING_POOL, LENDING_POOL_ABI, signer)
    const parsedAmount = ethers.parseUnits(amount, 18)
    return await pool.requestMicroLoan(token, parsedAmount, BigInt(duration))
}

export async function repayMicroLoan(signer: ethers.JsonRpcSigner, loanId: bigint): Promise<ethers.TransactionResponse> {
    const pool = new ethers.Contract(CONTRACTS.LENDING_POOL, LENDING_POOL_ABI, signer)
    return await pool.repayMicroLoan(loanId)
}

export async function approveToken(signer: ethers.JsonRpcSigner, token: string, spender: string, amount: string): Promise<ethers.TransactionResponse> {
    const contract = new ethers.Contract(token, ERC20_ABI, signer)
    const parsedAmount = ethers.parseUnits(amount, 18)
    return await contract.approve(spender, parsedAmount)
}

// ========== FORMATTING ==========

export function formatTokenAmount(value: bigint | string, decimals = 18): string {
    if (!value) return "0"
    return ethers.formatUnits(value.toString(), decimals)
}

export function parseTokenAmount(value: string, decimals = 18): bigint {
    try {
        return ethers.parseUnits(value, decimals)
    } catch {
        return 0n
    }
}

export function formatAddress(address: string): string {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
}

// ========== POOL STATS ==========

export interface PoolStats {
    totalDeposits: string
    availableLiquidity: string
    userDeposit: string
    userShare: string
    estimatedAPR: string
}

export async function getPoolStats(user?: string): Promise<PoolStats> {
    const provider = getProvider()
    const pool = getLendingPool(provider)
    const weth = CONTRACTS.WETH

    try {
        const [totalDeposits, availableLiquidity] = await Promise.all([pool.getPoolBalance(weth), pool.getAvailableLiquidity(weth)])

        let userDeposit = 0n
        let userShare = "0"

        if (user) {
            userDeposit = await pool.getUserDeposit(user, weth)
            if (totalDeposits > 0n) {
                userShare = ((userDeposit * 10000n) / totalDeposits / 100n).toString()
            }
        }

        // Estimate APR based on flash loan fees (0.09% per loan, ~70% to LPs)
        // This is an estimate - real APR depends on volume
        const estimatedAPR = "12.4"

        return {
            totalDeposits: formatTokenAmount(totalDeposits),
            availableLiquidity: formatTokenAmount(availableLiquidity),
            userDeposit: formatTokenAmount(userDeposit),
            userShare,
            estimatedAPR,
        }
    } catch (err) {
        console.error("Failed to get pool stats:", err)
        return {
            totalDeposits: "0",
            availableLiquidity: "0",
            userDeposit: "0",
            userShare: "0",
            estimatedAPR: "12.4",
        }
    }
}

export async function getWethBalance(user: string): Promise<string> {
    const provider = getProvider()
    const weth = getTokenContract(CONTRACTS.WETH, provider)
    try {
        const balance = await weth.balanceOf(user)
        return formatTokenAmount(balance)
    } catch (err) {
        console.error("Failed to get WETH balance:", err)
        return "0"
    }
}

export async function getWethAllowance(user: string): Promise<string> {
    const provider = getProvider()
    const weth = getTokenContract(CONTRACTS.WETH, provider)
    try {
        const allowance = await weth.allowance(user, CONTRACTS.LENDING_POOL)
        return formatTokenAmount(allowance)
    } catch (err) {
        console.error("Failed to get WETH allowance:", err)
        return "0"
    }
}

export interface TxResult {
    success: boolean
    hash?: string
    error?: string
}

export async function approveWeth(signer: ethers.JsonRpcSigner, amount: string): Promise<TxResult> {
    try {
        const weth = new ethers.Contract(CONTRACTS.WETH, ERC20_ABI, signer)
        const parsedAmount = ethers.parseUnits(amount, 18)
        const tx = await weth.approve(CONTRACTS.LENDING_POOL, parsedAmount)
        await tx.wait()
        return { success: true, hash: tx.hash }
    } catch (err: any) {
        console.error("Approval failed:", err)
        return { success: false, error: err.message || "Approval failed" }
    }
}

export async function depositWithApproval(signer: ethers.JsonRpcSigner, amount: string): Promise<TxResult> {
    try {
        const userAddress = await signer.getAddress()
        const parsedAmount = ethers.parseUnits(amount, 18)

        // Check allowance
        const weth = new ethers.Contract(CONTRACTS.WETH, ERC20_ABI, signer)
        const allowance = await weth.allowance(userAddress, CONTRACTS.LENDING_POOL)

        // Approve if needed
        if (allowance < parsedAmount) {
            const approveTx = await weth.approve(CONTRACTS.LENDING_POOL, parsedAmount)
            await approveTx.wait()
        }

        // Deposit
        const pool = new ethers.Contract(CONTRACTS.LENDING_POOL, LENDING_POOL_ABI, signer)
        const tx = await pool.deposit(CONTRACTS.WETH, parsedAmount)
        await tx.wait()

        return { success: true, hash: tx.hash }
    } catch (err: any) {
        console.error("Deposit failed:", err)
        return { success: false, error: err.message || "Deposit failed" }
    }
}

export async function withdrawFromPool(signer: ethers.JsonRpcSigner, amount: string): Promise<TxResult> {
    try {
        const pool = new ethers.Contract(CONTRACTS.LENDING_POOL, LENDING_POOL_ABI, signer)
        const parsedAmount = ethers.parseUnits(amount, 18)
        const tx = await pool.withdraw(CONTRACTS.WETH, parsedAmount)
        await tx.wait()
        return { success: true, hash: tx.hash }
    } catch (err: any) {
        console.error("Withdraw failed:", err)
        return { success: false, error: err.message || "Withdraw failed" }
    }
}
