import { useState, useCallback } from "react"
import { ethers } from "ethers"
import { CONTRACTS, FLASH_LOAN_ABI, LENDING_POOL_ABI, isContractDeployed } from "@/lib/contracts"

// Contract addresses
const FLASH_LOAN_ADDRESS = CONTRACTS.FLASH_LOAN
const WETH_ADDRESS = CONTRACTS.WETH
const LENDING_POOL_ADDRESS = CONTRACTS.LENDING_POOL

export interface FlashLoanParams {
    amount: string
    receiver?: string // If not provided, uses a default receiver
}

export interface FlashLoanResult {
    hash: string
    amount: string
    fee: string
    totalRepay: string
}

export interface AgentProfile {
    loanCount: number
    totalVolume: string
    successCount: number
    firstLoanTime: number
    lastLoanTime: number
    tier: number
}

export interface FlashLoanEvent {
    txHash: string
    amount: string
    fee: string
    timestamp: number
    receiver: string
}

export function useFlashLoan(provider: ethers.BrowserProvider | null, signer: ethers.JsonRpcSigner | null) {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    // Get provider (read-only)
    const getProvider = useCallback(() => {
        if (provider) return provider
        if (typeof window !== "undefined" && (window as any).ethereum) {
            return new ethers.BrowserProvider((window as any).ethereum)
        }
        return new ethers.JsonRpcProvider("https://mainnet.base.org")
    }, [provider])

    // Get max flash loan amount
    const getMaxFlashLoan = useCallback(async (): Promise<string> => {
        try {
            const prov = getProvider()
            const contract = new ethers.Contract(FLASH_LOAN_ADDRESS, FLASH_LOAN_ABI, prov)
            const maxLoan = await contract.maxFlashLoan(WETH_ADDRESS)
            return ethers.formatEther(maxLoan)
        } catch (err) {
            console.error("Failed to get max flash loan:", err)
            return "100" // Fallback
        }
    }, [getProvider])

    // Get flash fee
    const getFlashFee = useCallback(
        async (amount: string): Promise<string> => {
            try {
                const prov = getProvider()
                const contract = new ethers.Contract(FLASH_LOAN_ADDRESS, FLASH_LOAN_ABI, prov)
                const fee = await contract.flashFee(WETH_ADDRESS, ethers.parseEther(amount))
                return ethers.formatEther(fee)
            } catch {
                // Fallback calculation
                return (parseFloat(amount) * 0.0009).toFixed(6)
            }
        },
        [getProvider]
    )

    // Get agent profile
    const getAgentProfile = useCallback(
        async (address: string): Promise<AgentProfile | null> => {
            // Check if flash loan contract is deployed
            if (!isContractDeployed(FLASH_LOAN_ADDRESS)) {
                return {
                    loanCount: 0,
                    totalVolume: "0",
                    successCount: 0,
                    firstLoanTime: 0,
                    lastLoanTime: 0,
                    tier: 0,
                }
            }

            try {
                const prov = getProvider()
                const contract = new ethers.Contract(FLASH_LOAN_ADDRESS, FLASH_LOAN_ABI, prov)

                const [profile, tier] = await Promise.all([contract.getAgentProfile(address), contract.getAgentTier(address)])

                return {
                    loanCount: Number(profile.loanCount),
                    totalVolume: ethers.formatEther(profile.totalVolume),
                    successCount: Number(profile.successCount),
                    firstLoanTime: Number(profile.firstLoanTime),
                    lastLoanTime: Number(profile.lastLoanTime),
                    tier: Number(tier),
                }
            } catch (err) {
                console.error("Failed to get agent profile:", err)
                return null
            }
        },
        [getProvider]
    )

    // Get flash loan history for an address
    const getFlashLoanHistory = useCallback(
        async (address: string): Promise<FlashLoanEvent[]> => {
            // Check if flash loan contract is deployed
            if (!isContractDeployed(FLASH_LOAN_ADDRESS)) {
                return []
            }

            try {
                const prov = getProvider()
                const contract = new ethers.Contract(FLASH_LOAN_ADDRESS, FLASH_LOAN_ABI, prov)

                // Query FlashLoan events for this initiator
                // Base mainnet launched around block 1 (June 2023), use a reasonable start block
                const currentBlock = await prov.getBlockNumber()
                const startBlock = Math.max(currentBlock - 100000, 0) // Last ~100k blocks (~2 days)

                const filter = contract.filters.FlashLoan(address, null, null)
                const events = await contract.queryFilter(filter, startBlock, "latest")

                return events.map((event: any) => ({
                    txHash: event.transactionHash,
                    amount: ethers.formatEther(event.args.amount),
                    fee: ethers.formatEther(event.args.fee),
                    timestamp: Number(event.args.timestamp),
                    receiver: event.args.receiver,
                }))
            } catch (err) {
                console.error("Failed to get flash loan history:", err)
                return []
            }
        },
        [getProvider]
    )

    // Execute flash loan
    const executeFlashLoan = useCallback(
        async (params: FlashLoanParams): Promise<FlashLoanResult | null> => {
            if (!signer) {
                setError("Wallet not connected")
                return null
            }

            setLoading(true)
            setError(null)

            try {
                const contract = new ethers.Contract(FLASH_LOAN_ADDRESS, FLASH_LOAN_ABI, signer)
                const amountWei = ethers.parseEther(params.amount)

                // Get fee
                const feeWei = await contract.flashFee(WETH_ADDRESS, amountWei)

                // For MVP, we'll use a simple receiver that just repays
                // In production, agents will have their own receiver contracts
                const receiver = params.receiver || FLASH_LOAN_ADDRESS // Placeholder

                // Execute flash loan
                const tx = await contract.flashLoan(
                    receiver,
                    WETH_ADDRESS,
                    amountWei,
                    "0x" // No data for simple loans
                )

                await tx.wait()

                return {
                    hash: tx.hash,
                    amount: params.amount,
                    fee: ethers.formatEther(feeWei),
                    totalRepay: ethers.formatEther(amountWei + feeWei),
                }
            } catch (err: any) {
                console.error("Flash loan failed:", err)
                setError(err.message || "Transaction failed")
                return null
            } finally {
                setLoading(false)
            }
        },
        [signer]
    )

    // Get available liquidity from X7 pool
    const getAvailableLiquidity = useCallback(async (): Promise<string> => {
        try {
            const prov = getProvider()
            const contract = new ethers.Contract(LENDING_POOL_ADDRESS, LENDING_POOL_ABI, prov)
            const liquidity = await contract.getAvailableLiquidity(WETH_ADDRESS)
            return ethers.formatEther(liquidity)
        } catch (err) {
            console.error("Failed to get liquidity:", err)
            return "300" // Fallback to PRD amount
        }
    }, [getProvider])

    // Check if flash loan contract is deployed
    const isFlashLoanDeployed = useCallback(() => {
        return isContractDeployed(FLASH_LOAN_ADDRESS)
    }, [])

    return {
        loading,
        error,
        getMaxFlashLoan,
        getFlashFee,
        getAgentProfile,
        getFlashLoanHistory,
        executeFlashLoan,
        getAvailableLiquidity,
        isFlashLoanDeployed,
    }
}
