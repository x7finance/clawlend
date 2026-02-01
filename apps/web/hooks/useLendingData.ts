import { useState, useEffect, useCallback, useRef } from "react"
import { getPoolStats, getWethBalance, getWethAllowance, depositWithApproval, withdrawFromPool, parseTokenAmount, PoolStats } from "@/hooks/useLending"
import { isContractDeployed, CONTRACTS } from "@/lib/contracts"
import { ethers } from "ethers"

interface LendingState {
    poolStats: PoolStats | null
    wethBalance: string
    wethAllowance: string
    isPoolDeployed: boolean
}

interface TxStatus {
    type: "success" | "error"
    message: string
}

interface UseLendingDataResult {
    state: LendingState
    isLoading: boolean
    isRefreshing: boolean
    error: Error | null
    txStatus: TxStatus | null
    refetch: () => Promise<void>
    deposit: (amount: string) => Promise<boolean>
    withdraw: (amount: string) => Promise<boolean>
    clearTxStatus: () => void
    needsApproval: (amount: string) => boolean
}

const DEFAULT_STATE: LendingState = {
    poolStats: null,
    wethBalance: "0",
    wethAllowance: "0",
    isPoolDeployed: true,
}

export function useLendingData(address: string | null, signer: ethers.JsonRpcSigner | null): UseLendingDataResult {
    const [state, setState] = useState<LendingState>(DEFAULT_STATE)
    const [isLoading, setIsLoading] = useState(true)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [error, setError] = useState<Error | null>(null)
    const [txStatus, setTxStatus] = useState<TxStatus | null>(null)

    const mountedRef = useRef(true)
    const hasLoadedRef = useRef(false)

    const refetch = useCallback(async () => {
        if (!mountedRef.current) return

        if (!hasLoadedRef.current) {
            setIsLoading(true)
        } else {
            setIsRefreshing(true)
        }
        setError(null)

        try {
            const deployed = isContractDeployed(CONTRACTS.LENDING_POOL)

            if (!deployed) {
                if (mountedRef.current) {
                    setState((prev) => ({ ...prev, isPoolDeployed: false }))
                    hasLoadedRef.current = true
                }
                return
            }

            const poolStats = await getPoolStats(address || undefined)

            let wethBalance = "0"
            let wethAllowance = "0"

            if (address) {
                const [balance, allowance] = await Promise.all([getWethBalance(address), getWethAllowance(address)])
                wethBalance = balance
                wethAllowance = allowance
            }

            if (mountedRef.current) {
                setState({
                    poolStats,
                    wethBalance,
                    wethAllowance,
                    isPoolDeployed: true,
                })
                hasLoadedRef.current = true
            }
        } catch (err) {
            console.error("Failed to fetch lending data:", err)
            if (mountedRef.current) {
                setError(err instanceof Error ? err : new Error("Failed to fetch data"))
            }
        } finally {
            if (mountedRef.current) {
                setIsLoading(false)
                setIsRefreshing(false)
            }
        }
    }, [address])

    useEffect(() => {
        mountedRef.current = true
        hasLoadedRef.current = false
        refetch()

        return () => {
            mountedRef.current = false
        }
    }, [refetch])

    const deposit = useCallback(
        async (amount: string): Promise<boolean> => {
            if (!signer) {
                setTxStatus({ type: "error", message: "Wallet not connected" })
                return false
            }

            setTxStatus(null)

            try {
                const result = await depositWithApproval(signer, amount)
                if (result.success) {
                    setTxStatus({ type: "success", message: `Deposited ${amount} WETH successfully!` })
                    await refetch()
                    return true
                }
                setTxStatus({ type: "error", message: result.error || "Deposit failed" })
                return false
            } catch (err: any) {
                setTxStatus({ type: "error", message: err.message || "Transaction failed" })
                return false
            }
        },
        [signer, refetch]
    )

    const withdraw = useCallback(
        async (amount: string): Promise<boolean> => {
            if (!signer) {
                setTxStatus({ type: "error", message: "Wallet not connected" })
                return false
            }

            setTxStatus(null)

            try {
                const result = await withdrawFromPool(signer, amount)
                if (result.success) {
                    setTxStatus({ type: "success", message: `Withdrew ${amount} WETH successfully!` })
                    await refetch()
                    return true
                }
                setTxStatus({ type: "error", message: result.error || "Withdraw failed" })
                return false
            } catch (err: any) {
                setTxStatus({ type: "error", message: err.message || "Transaction failed" })
                return false
            }
        },
        [signer, refetch]
    )

    const clearTxStatus = useCallback(() => setTxStatus(null), [])

    const needsApproval = useCallback(
        (amount: string): boolean => {
            if (!amount) return false
            const amountWei = parseTokenAmount(amount)
            const allowanceWei = parseTokenAmount(state.wethAllowance)
            return allowanceWei < amountWei
        },
        [state.wethAllowance]
    )

    return {
        state,
        isLoading,
        isRefreshing,
        error,
        txStatus,
        refetch,
        deposit,
        withdraw,
        clearTxStatus,
        needsApproval,
    }
}
