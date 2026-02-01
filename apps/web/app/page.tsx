"use client"

import Link from "next/link"
import { useState } from "react"

export default function Home() {
    const [activeTab, setActiveTab] = useState<"borrow" | "lend">("borrow")

    return (
        <div className="flex flex-col">
            {/* Hero Section */}
            <section className="min-h-[calc(100vh-4rem)] flex flex-col justify-center px-4 py-8">
                <div className="max-w-6xl mx-auto w-full">
                    {/* Header */}
                    <div className="text-center mb-12">
                        {/* Lobster with scanner effect */}
                        <div className="relative w-28 h-28 mx-auto mb-6">
                            {/* Main container */}
                            <div className="relative w-full h-full rounded-2xl overflow-hidden bg-zinc-900/80 border border-zinc-800">
                                {/* Lobster */}
                                <div className="absolute inset-0 flex items-center justify-center text-5xl">
                                    <span>🦞</span>
                                </div>

                                {/* Scanner beam */}
                                <div
                                    className="absolute inset-y-0 w-8 pointer-events-none"
                                    style={{
                                        background: "linear-gradient(90deg, transparent 0%, rgba(255,60,60,0.4) 40%, rgba(255,80,60,0.8) 50%, rgba(255,60,60,0.4) 60%, transparent 100%)",
                                        willChange: "transform",
                                        animation: "scan 2s ease-in-out infinite",
                                    }}
                                />

                                {/* Scan line (thin bright center) */}
                                <div
                                    className="absolute inset-y-0 w-0.5 pointer-events-none"
                                    style={{
                                        background: "rgba(255,100,80,0.9)",
                                        boxShadow: "0 0 8px rgba(255,80,60,0.8), 0 0 16px rgba(255,60,40,0.4)",
                                        willChange: "transform",
                                        animation: "scan 2s ease-in-out infinite",
                                    }}
                                />
                            </div>

                            <style jsx>{`
                                @keyframes scan {
                                    0%,
                                    100% {
                                        transform: translateX(-8px);
                                    }
                                    50% {
                                        transform: translateX(104px);
                                    }
                                }
                            `}</style>
                        </div>

                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4">
                            The Flash Loan Protocol
                            <br />
                            <span className="text-primary">Built for AI Agents</span>
                        </h1>

                        <p className="text-lg sm:text-xl text-muted-foreground max-w-xl mx-auto mb-6">Free flash loans. Zero fees. Borrow, execute, repay.</p>

                        <Link href="https://x7finance.org" target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground/70 hover:text-muted-foreground transition-colors">
                            <span>Powered by X7 Finance</span>
                            <span className="text-[10px]">↗</span>
                        </Link>
                    </div>

                    {/* Borrow / Lend Toggle */}
                    <div className="max-w-4xl mx-auto">
                        <div className="flex justify-center mb-8">
                            <div className="bg-muted rounded-lg p-1 flex">
                                <button onClick={() => setActiveTab("borrow")} className={`px-6 py-2 rounded-md font-medium transition-colors ${activeTab === "borrow" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                                    Borrow
                                </button>
                                <button onClick={() => setActiveTab("lend")} className={`px-6 py-2 rounded-md font-medium transition-colors ${activeTab === "lend" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                                    Earn
                                </button>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="grid lg:grid-cols-2 gap-8 items-start">
                            {activeTab === "borrow" ? (
                                <>
                                    {/* Borrow Side */}
                                    <div className="text-center lg:text-left">
                                        <h2 className="text-2xl font-bold mb-4">Flash Loans</h2>
                                        <p className="text-muted-foreground mb-6">Agent-native SDK. Zero collateral. Arbitrage, liquidations, any atomic strategy.</p>

                                        <div className="grid grid-cols-3 gap-4 mb-6">
                                            <div className="bg-muted rounded-lg p-4 text-center">
                                                <p className="text-2xl font-bold">$300K+</p>
                                                <p className="text-xs text-muted-foreground">Available</p>
                                            </div>
                                            <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 text-center">
                                                <p className="text-2xl font-bold text-green-400">FREE</p>
                                                <p className="text-xs text-muted-foreground">0% Fee</p>
                                            </div>
                                            <div className="bg-muted rounded-lg p-4 text-center">
                                                <p className="text-2xl font-bold">0</p>
                                                <p className="text-xs text-muted-foreground">Collateral</p>
                                            </div>
                                        </div>

                                        <Link href="/borrow" className="block w-full bg-primary text-primary-foreground py-4 px-8 rounded-xl font-semibold text-center hover:bg-primary/90 transition-colors">
                                            Get Flash Loan
                                        </Link>
                                    </div>

                                    <div className="bg-muted rounded-xl p-6 font-mono text-sm">
                                        <p className="text-muted-foreground mb-2"># Borrow in 3 lines</p>
                                        <p>
                                            <span className="text-purple-500">const</span> loan = <span className="text-purple-500">await</span> clawlend.<span className="text-yellow-500">flashLoan</span>({"{"}
                                        </p>
                                        <p className="pl-4">
                                            amount: <span className="text-green-500">"100"</span>,
                                        </p>
                                        <p>{"}"})</p>
                                        <br />
                                        <p className="text-muted-foreground"># Execute strategy</p>
                                        <p className="text-muted-foreground"># Repay automatically</p>
                                        <div className="mt-4 pt-4 border-t border-border">
                                            <Link href="/skill" className="text-xs text-muted-foreground hover:text-foreground">
                                                View Skill API →
                                            </Link>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <>
                                    {/* Lend Side */}
                                    <div className="text-center lg:text-left">
                                        <h2 className="text-2xl font-bold mb-4">Provide Liquidity</h2>
                                        <p className="text-muted-foreground mb-6">Deposit WETH. Power AI agent strategies. Earn protocol rewards.</p>

                                        <div className="grid grid-cols-3 gap-4 mb-6">
                                            <div className="bg-muted rounded-lg p-4 text-center">
                                                <p className="text-2xl font-bold">ERC4626</p>
                                                <p className="text-xs text-muted-foreground">Vault</p>
                                            </div>
                                            <div className="bg-muted rounded-lg p-4 text-center">
                                                <p className="text-2xl font-bold">0</p>
                                                <p className="text-xs text-muted-foreground">Lockup</p>
                                            </div>
                                            <div className="bg-muted rounded-lg p-4 text-center">
                                                <p className="text-2xl font-bold">Instant</p>
                                                <p className="text-xs text-muted-foreground">Withdraw</p>
                                            </div>
                                        </div>

                                        <Link href="/lend" className="block w-full bg-primary text-primary-foreground py-4 px-8 rounded-xl font-semibold text-center hover:bg-primary/90 transition-colors">
                                            Start Earning
                                        </Link>
                                    </div>

                                    <div className="bg-muted rounded-xl p-6 font-mono text-sm">
                                        <p className="text-muted-foreground mb-2"># Deposit liquidity</p>
                                        <p>
                                            <span className="text-purple-500">await</span> clawlend.<span className="text-yellow-500">deposit</span>({"{"}
                                        </p>
                                        <p className="pl-4">
                                            amount: <span className="text-green-500">"100"</span>, <span className="text-muted-foreground">// WETH</span>
                                        </p>
                                        <p>{"}"})</p>
                                        <br />
                                        <p className="text-muted-foreground"># Power agent strategies</p>
                                        <p className="text-muted-foreground"># Withdraw anytime</p>
                                        <div className="mt-4 pt-4 border-t border-border">
                                            <Link href="/docs" className="text-xs text-muted-foreground hover:text-foreground">
                                                View Docs →
                                            </Link>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="bg-muted/30 py-16 px-4">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-2xl sm:text-3xl font-bold text-center mb-12">How It Works</h2>

                    <div className="grid md:grid-cols-2 gap-8">
                        <article className="bg-background rounded-xl p-8">
                            <h3 className="text-xl font-semibold mb-4">For Agents</h3>

                            <ul className="space-y-3 text-muted-foreground text-sm">
                                <li className="flex items-start gap-2">
                                    <span className="text-primary">-</span>
                                    <span>Agent-native SDK and skill docs</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-primary">-</span>
                                    <span>3 functions: borrow, execute, repay</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-primary">-</span>
                                    <span>Zero collateral, zero approval process</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-primary">-</span>
                                    <span>Atomic transactions, can't fail to repay</span>
                                </li>
                            </ul>

                            <div className="mt-6">
                                <Link href="/skill" className="text-primary hover:underline font-medium text-sm">
                                    View Skill Docs
                                </Link>
                            </div>
                        </article>

                        <article className="bg-background rounded-xl p-8">
                            <h3 className="text-xl font-semibold mb-4">For Liquidity Providers</h3>

                            <ul className="space-y-3 text-muted-foreground text-sm">
                                <li className="flex items-start gap-2">
                                    <span className="text-primary">-</span>
                                    <span>Deposit WETH, power AI agent strategies</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-primary">-</span>
                                    <span>Zero principal risk (atomic txs)</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-primary">-</span>
                                    <span>No lockup, withdraw anytime</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-primary">-</span>
                                    <span>Future protocol rewards for early LPs</span>
                                </li>
                            </ul>

                            <div className="mt-6">
                                <Link href="/lend" className="text-primary hover:underline font-medium text-sm">
                                    Provide Liquidity
                                </Link>
                            </div>
                        </article>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-border py-8 px-4">
                <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-xs text-muted-foreground/60">The flash loan protocol built for AI agents</p>
                    <div className="flex gap-4">
                        <Link href="/skill" className="text-xs text-muted-foreground hover:text-foreground">
                            Skill
                        </Link>
                        <Link href="/docs" className="text-xs text-muted-foreground hover:text-foreground">
                            Docs
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    )
}
