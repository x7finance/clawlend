import { useState, useEffect, useCallback, useRef } from "react"
import { ethers } from "ethers"
import { CONTRACTS, FLASH_LOAN_ABI, LENDING_POOL_ABI, isContractDeployed } from "@/lib/contracts"

export interface PoolData {
    available: number
    maxLoan: number
}

interface UsePoolDataResult {
    data: PoolData
    isLoading: boolean
    error: Error | null
    refetch: () => void
}

const DEFAULT_DATA: PoolData = { available: 100, maxLoan: 10 }
const REFETCH_INTERVAL = 30_000

function getReadProvider(): ethers.Provider {
    if (typeof window !== "undefined" && (window as any).ethereum) {
        return new ethers.BrowserProvider((window as any).ethereum)
    }
    return new ethers.JsonRpcProvider("https://mainnet.base.org")
}

async function fetchPoolData(): Promise<PoolData> {
    const provider = getReadProvider()

    // Check if contracts are deployed
    const flashLoanDeployed = isContractDeployed(CONTRACTS.FLASH_LOAN)
    const lendingPoolDeployed = isContractDeployed(CONTRACTS.LENDING_POOL)

    if (!lendingPoolDeployed) {
        return DEFAULT_DATA
    }

    const lendingPoolContract = new ethers.Contract(CONTRACTS.LENDING_POOL, LENDING_POOL_ABI, provider)

    // Fetch liquidity from lending pool
    const liquidityWei = await lendingPoolContract.getAvailableLiquidity(CONTRACTS.WETH)
    const available = Math.floor(Number(ethers.formatEther(liquidityWei)))

    // Fetch max loan from flash loan contract if deployed, otherwise use liquidity
    let maxLoan = available
    if (flashLoanDeployed) {
        try {
            const flashLoanContract = new ethers.Contract(CONTRACTS.FLASH_LOAN, FLASH_LOAN_ABI, provider)
            const maxLoanWei = await flashLoanContract.maxFlashLoan(CONTRACTS.WETH)
            maxLoan = Math.floor(Number(ethers.formatEther(maxLoanWei)))
        } catch {
            // Flash loan contract might not support maxFlashLoan, use available liquidity
        }
    }

    return { available, maxLoan }
}

export function usePoolData(): UsePoolDataResult {
    const [data, setData] = useState<PoolData>(DEFAULT_DATA)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<Error | null>(null)
    const mountedRef = useRef(true)

    const refetch = useCallback(async () => {
        if (!mountedRef.current) return

        setIsLoading(true)
        setError(null)

        try {
            const poolData = await fetchPoolData()
            if (mountedRef.current) {
                setData(poolData)
            }
        } catch (err) {
            console.error("Failed to fetch pool data:", err)
            if (mountedRef.current) {
                setError(err instanceof Error ? err : new Error("Failed to fetch pool data"))
            }
        } finally {
            if (mountedRef.current) {
                setIsLoading(false)
            }
        }
    }, [])

    useEffect(() => {
        mountedRef.current = true
        refetch()

        const interval = setInterval(refetch, REFETCH_INTERVAL)

        return () => {
            mountedRef.current = false
            clearInterval(interval)
        }
    }, [refetch])

    return { data, isLoading, error, refetch }
}
