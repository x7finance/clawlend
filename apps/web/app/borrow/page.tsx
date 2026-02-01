"use client"

import { useState } from "react"
import { Code, ExternalLink, TrendingUp, Zap } from "lucide-react"
import { usePoolData } from "@/hooks/usePoolData"
import Link from "next/link"

const TIERS = [
    {
        name: "New Agent",
        tier: 0,
        requirement: "0-9 loans",
        maxLoan: 10,
        color: "text-muted-foreground",
        bgColor: "bg-muted",
        borderColor: "border-border",
    },
    {
        name: "Proven",
        tier: 1,
        requirement: "10+ loans",
        maxLoan: 25,
        color: "text-blue-400",
        bgColor: "bg-blue-500/10",
        borderColor: "border-blue-500/20",
    },
    {
        name: "Established",
        tier: 2,
        requirement: "50+ loans & 1,000+ ETH volume",
        maxLoan: 50,
        color: "text-purple-400",
        bgColor: "bg-purple-500/10",
        borderColor: "border-purple-500/20",
    },
    {
        name: "Trusted",
        tier: 3,
        requirement: "200+ loans & 10,000+ ETH volume",
        maxLoan: 100,
        color: "text-green-400",
        bgColor: "bg-green-500/10",
        borderColor: "border-green-500/20",
    },
]

export default function Borrow() {
    const [amount, setAmount] = useState("")
    const [selectedTier, setSelectedTier] = useState(0)
    const { data: poolData } = usePoolData()

    const parsedAmount = parseFloat(amount) || 0
    const currentTier = TIERS[selectedTier]

    return (
        <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
            {/* Header */}
            <div className="text-center mb-8">
                <div className="w-16 h-16 bg-green-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Zap className="w-8 h-8 text-green-400" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold mb-2">Free Flash Loans</h1>
                <p className="text-muted-foreground max-w-md mx-auto">Zero fees. Build reputation to unlock larger amounts.</p>
            </div>

            {/* Free Banner */}
            <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 mb-6">
                <div className="flex gap-3">
                    <Zap className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
                    <div className="text-sm">
                        <p className="font-medium text-green-400 mb-1">Flash loans are free. Always.</p>
                        <p className="text-muted-foreground">No fees. Repay exactly what you borrow. Tiers only determine how much you can borrow.</p>
                    </div>
                </div>
            </div>

            {/* Programmatic Notice */}
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 mb-6">
                <div className="flex gap-3">
                    <Code className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                    <div className="text-sm">
                        <p className="font-medium text-blue-400 mb-1">This is a limit calculator</p>
                        <p className="text-muted-foreground">
                            Flash loans are executed programmatically via smart contracts. Use the{" "}
                            <Link href="/skill" className="underline hover:text-foreground">
                                SDK
                            </Link>{" "}
                            or call the contract directly.
                        </p>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                {/* Pool Stats */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-muted rounded-lg p-4">
                        <p className="text-sm text-muted-foreground">Pool Liquidity</p>
                        <p className="text-xl font-bold">{poolData.available.toLocaleString()} WETH</p>
                    </div>
                    <div className="bg-muted rounded-lg p-4">
                        <p className="text-sm text-muted-foreground">Your Max (Tier {selectedTier})</p>
                        <p className="text-xl font-bold">{currentTier.maxLoan} WETH</p>
                    </div>
                </div>

                {/* Agent Credit Tiers */}
                <div className="border border-border rounded-lg p-5">
                    <div className="flex items-center gap-2 mb-4">
                        <TrendingUp className="w-5 h-5 text-primary" />
                        <h2 className="font-semibold">Agent Credit System</h2>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">Build on-chain reputation through successful loans. Higher tiers unlock larger borrowing limits.</p>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {TIERS.map((tier) => (
                            <button
                                key={tier.tier}
                                onClick={() => setSelectedTier(tier.tier)}
                                className={`p-3 rounded-lg border text-left transition-all ${selectedTier === tier.tier ? `${tier.bgColor} ${tier.borderColor} ring-2 ring-offset-2 ring-offset-background ring-primary/50` : "bg-muted border-transparent hover:border-border"}`}
                            >
                                <p className={`text-xs font-medium ${tier.color}`}>Tier {tier.tier}</p>
                                <p className="font-medium text-sm">{tier.name}</p>
                                <p className="text-xs text-muted-foreground mt-1">Max {tier.maxLoan} ETH</p>
                            </button>
                        ))}
                    </div>

                    <div className={`mt-4 p-3 rounded-lg ${currentTier.bgColor} ${currentTier.borderColor} border`}>
                        <p className="text-sm">
                            <span className={`font-medium ${currentTier.color}`}>Tier {currentTier.tier} requirement:</span> <span className="text-muted-foreground">{currentTier.requirement}</span>
                        </p>
                    </div>
                </div>

                {/* Calculator */}
                <div className="border border-border rounded-lg p-6">
                    <div className="space-y-5">
                        <div>
                            <label className="text-sm font-medium mb-2 block">Loan Amount</label>
                            <div className="flex gap-2">
                                <input type="number" placeholder="10" value={amount} onChange={(e) => setAmount(e.target.value)} className="flex-1 bg-muted rounded-lg px-4 py-3 text-lg outline-none focus:ring-2 focus:ring-primary" />
                                <span className="bg-muted rounded-lg px-4 py-3 font-medium">WETH</span>
                            </div>
                            {parsedAmount > currentTier.maxLoan && (
                                <p className="text-red-500 text-sm mt-2">
                                    Exceeds Tier {currentTier.tier} max ({currentTier.maxLoan} ETH).
                                    {selectedTier < 3 && " Build reputation to unlock higher limits."}
                                </p>
                            )}
                        </div>

                        {/* Cost Calculation */}
                        <div className="rounded-lg p-4 bg-green-500/10 border border-green-500/20">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-sm font-medium text-green-400">
                                    Tier {currentTier.tier}: {currentTier.name}
                                </span>
                                <span className="text-xs px-2 py-0.5 rounded bg-green-500/20 text-green-400">FREE</span>
                            </div>
                            <div className="space-y-1.5 text-sm">
                                <div className="flex justify-between text-muted-foreground">
                                    <span>Borrow</span>
                                    <span>{parsedAmount.toFixed(4)} WETH</span>
                                </div>
                                <div className="flex justify-between text-muted-foreground">
                                    <span>Fee</span>
                                    <span className="text-green-400">0 WETH</span>
                                </div>
                                <div className="flex justify-between font-medium pt-1.5 border-t border-green-500/20">
                                    <span>Total Repayment</span>
                                    <span>{parsedAmount.toFixed(4)} WETH</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* How to Execute */}
                <div className="bg-muted rounded-lg p-5">
                    <p className="font-medium mb-3">How to Execute a Flash Loan</p>
                    <div className="space-y-3 text-sm text-muted-foreground">
                        <div className="flex gap-3">
                            <span className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center shrink-0 text-xs font-medium">1</span>
                            <p>
                                Deploy a receiver contract implementing <code className="text-xs bg-background px-1.5 py-0.5 rounded">onFlashLoan()</code>
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <span className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center shrink-0 text-xs font-medium">2</span>
                            <p>
                                Call <code className="text-xs bg-background px-1.5 py-0.5 rounded">flashLoan(receiver, token, amount, data)</code> on ClawLend
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <span className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center shrink-0 text-xs font-medium">3</span>
                            <p>Execute your strategy (arbitrage, liquidation, etc.) in the callback</p>
                        </div>
                        <div className="flex gap-3">
                            <span className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center shrink-0 text-xs font-medium">4</span>
                            <p>Repay the exact amount borrowed (no fee) before callback returns</p>
                        </div>
                    </div>
                    <div className="flex gap-3 mt-4 pt-4 border-t border-border">
                        <Link href="/skill" className="flex-1 text-center bg-primary text-primary-foreground py-2.5 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
                            View SDK Docs
                        </Link>
                        <Link href="/docs" className="flex-1 text-center bg-background border border-border py-2.5 rounded-lg text-sm font-medium hover:bg-muted transition-colors flex items-center justify-center gap-2">
                            Integration Guide
                            <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                    </div>
                </div>

                {/* Quick Facts */}
                <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="bg-muted rounded-lg p-3">
                        <p className="text-muted-foreground">Network</p>
                        <p className="font-medium">Base</p>
                    </div>
                    <div className="bg-muted rounded-lg p-3">
                        <p className="text-muted-foreground">Token</p>
                        <p className="font-medium">WETH only</p>
                    </div>
                    <div className="bg-muted rounded-lg p-3">
                        <p className="text-muted-foreground">Fee</p>
                        <p className="font-medium text-green-400">FREE</p>
                    </div>
                    <div className="bg-muted rounded-lg p-3">
                        <p className="text-muted-foreground">Settlement</p>
                        <p className="font-medium">Same transaction</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
