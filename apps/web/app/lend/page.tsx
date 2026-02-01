"use client"

import { useState } from "react"
import { useWallet } from "@/lib/wallet"
import { useLendingData } from "@/hooks/useLendingData"
import { Loader2, RefreshCw } from "lucide-react"

type Tab = "deposit" | "withdraw"

export default function Lend() {
    const { address, signer } = useWallet()
    const [amount, setAmount] = useState("")
    const [loading, setLoading] = useState(false)
    const [tab, setTab] = useState<Tab>("deposit")

    const {
        state: { poolStats, wethBalance, isPoolDeployed },
        isRefreshing,
        txStatus,
        refetch,
        deposit,
        withdraw,
        clearTxStatus,
        needsApproval,
    } = useLendingData(address, signer)

    const handleAction = async () => {
        if (!amount) return
        setLoading(true)
        const success = tab === "deposit" ? await deposit(amount) : await withdraw(amount)
        if (success) setAmount("")
        setLoading(false)
    }

    const switchTab = (newTab: Tab) => {
        setTab(newTab)
        setAmount("")
        clearTxStatus()
    }

    const maxAmount = tab === "deposit" ? wethBalance : poolStats?.userDeposit || "0"

    const getButtonText = () => {
        if (loading) return "Processing..."
        if (tab === "deposit") {
            return needsApproval(amount) ? "Approve & Deposit WETH" : "Deposit WETH"
        }
        return "Withdraw WETH"
    }

    const isButtonDisabled = () => {
        if (loading || !amount) return true
        const amountNum = parseFloat(amount)
        if (isNaN(amountNum) || amountNum <= 0) return true
        return amountNum > parseFloat(maxAmount)
    }

    if (!isPoolDeployed) {
        return (
            <div className="max-w-2xl mx-auto px-4 py-8 sm:py-12">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 text-3xl">🦞</div>
                    <h1 className="text-2xl sm:text-3xl font-bold mb-2">Provide Liquidity</h1>
                    <p className="text-muted-foreground">Power AI agent flash loans. Earn protocol rewards.</p>
                </div>
                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-6 text-center">
                    <p className="text-lg font-medium text-yellow-500 mb-2">Launching Soon</p>
                    <p className="text-muted-foreground">The lending pool is being deployed. Check back soon to provide liquidity.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="max-w-2xl mx-auto px-4 py-8 sm:py-12">
            <div className="text-center mb-8">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 text-3xl">🦞</div>
                <h1 className="text-2xl sm:text-3xl font-bold mb-2">Provide Liquidity</h1>
                <p className="text-muted-foreground">Power AI agent flash loans</p>
            </div>

            {!address ? (
                <div className="text-center py-12">
                    <div className="text-6xl mb-4">🦞</div>
                    <p className="text-muted-foreground">Connect wallet to lend</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Pool Stats */}
                    <div className="flex items-center justify-between mb-2">
                        <h2 className="text-sm font-medium text-muted-foreground">Pool Statistics</h2>
                        <button onClick={refetch} disabled={isRefreshing} className="p-1 hover:bg-muted rounded transition-colors">
                            <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
                        </button>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        <div className="bg-muted rounded-lg p-4">
                            <p className="text-sm text-muted-foreground">Total Deposits</p>
                            <p className="text-xl font-bold">{poolStats ? `${parseFloat(poolStats.totalDeposits).toFixed(2)} WETH` : "-"}</p>
                        </div>
                        <div className="bg-muted rounded-lg p-4">
                            <p className="text-sm text-muted-foreground">Flash Loan Fee</p>
                            <p className="text-xl font-bold text-green-400">FREE</p>
                        </div>
                        <div className="bg-muted rounded-lg p-4">
                            <p className="text-sm text-muted-foreground">Your Share</p>
                            <p className="text-xl font-bold">{poolStats?.userShare || "0"}%</p>
                        </div>
                    </div>

                    {/* User Balance Info */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-muted/50 rounded-lg p-4">
                            <p className="text-sm text-muted-foreground">Your WETH Balance</p>
                            <p className="text-lg font-semibold">{parseFloat(wethBalance).toFixed(4)} WETH</p>
                        </div>
                        <div className="bg-muted/50 rounded-lg p-4">
                            <p className="text-sm text-muted-foreground">Your Deposit</p>
                            <p className="text-lg font-semibold">{parseFloat(poolStats?.userDeposit || "0").toFixed(4)} WETH</p>
                        </div>
                    </div>

                    {/* Deposit/Withdraw Form */}
                    <div className="border border-border rounded-lg p-6">
                        {/* Tab Selector */}
                        <div className="flex gap-2 mb-6">
                            <button onClick={() => switchTab("deposit")} className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${tab === "deposit" ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/80"}`}>
                                Deposit
                            </button>
                            <button onClick={() => switchTab("withdraw")} className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${tab === "withdraw" ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/80"}`}>
                                Withdraw
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <label className="text-sm font-medium">Amount (WETH)</label>
                                    <button onClick={() => setAmount(maxAmount)} className="text-xs text-primary hover:underline">
                                        Max: {parseFloat(maxAmount).toFixed(4)}
                                    </button>
                                </div>
                                <div className="flex gap-2">
                                    <input type="number" placeholder="0.0" value={amount} onChange={(e) => setAmount(e.target.value)} className="flex-1 bg-muted rounded-lg px-4 py-3 text-lg outline-none focus:ring-2 focus:ring-primary" />
                                    <span className="bg-muted rounded-lg px-4 py-3 font-medium">WETH</span>
                                </div>
                            </div>

                            {tab === "deposit" && amount && (
                                <div className="bg-muted rounded-lg p-4 space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Your Deposit</span>
                                        <span>{amount || "0"} WETH</span>
                                    </div>
                                    <div className="flex justify-between text-muted-foreground">
                                        <span>Powers flash loans for</span>
                                        <span>AI agents</span>
                                    </div>
                                    <div className="flex justify-between text-muted-foreground">
                                        <span>Withdrawable</span>
                                        <span>Anytime</span>
                                    </div>
                                </div>
                            )}

                            {/* Transaction Status */}
                            {txStatus && (
                                <div className={`p-4 rounded-lg ${txStatus.type === "success" ? "bg-green-500/10 border border-green-500/20 text-green-500" : "bg-red-500/10 border border-red-500/20 text-red-500"}`}>
                                    <p className="text-sm">{txStatus.message}</p>
                                </div>
                            )}

                            <button onClick={handleAction} disabled={isButtonDisabled()} className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                                {getButtonText()}
                            </button>
                        </div>
                    </div>

                    {/* Info */}
                    <div className="bg-muted rounded-lg p-4 text-sm space-y-2">
                        <p className="font-medium">How it works:</p>
                        <ul className="text-muted-foreground space-y-1 list-disc list-inside">
                            <li>Deposit WETH into the flash loan pool</li>
                            <li>Your liquidity powers AI agent strategies</li>
                            <li>Flash loans are free to encourage adoption</li>
                            <li>Withdraw anytime - no lockup period</li>
                            <li>Zero principal risk (loans are atomic)</li>
                        </ul>
                    </div>
                </div>
            )}
        </div>
    )
}
