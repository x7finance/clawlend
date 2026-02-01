"use client"

import { useState, useEffect, useCallback } from "react"
import { useWallet } from "@/lib/wallet"
import { useFlashLoan, AgentProfile, FlashLoanEvent } from "@/hooks/useFlashLoan"
import { Loader2, Activity, TrendingUp, Zap, History, ExternalLink, RefreshCw, Info } from "lucide-react"

const BASESCAN_URL = "https://basescan.org/tx/"

function formatTimestamp(timestamp: number): string {
    if (!timestamp) return "-"
    const date = new Date(timestamp * 1000)
    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    })
}

function formatTimeAgo(timestamp: number): string {
    if (!timestamp) return "-"
    const now = Date.now()
    const diff = now - timestamp * 1000
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (days > 0) return `${days}d ago`
    if (hours > 0) return `${hours}h ago`
    if (minutes > 0) return `${minutes}m ago`
    return "just now"
}

function truncateHash(hash: string): string {
    return `${hash.slice(0, 10)}...${hash.slice(-8)}`
}

export default function AgentConsole() {
    const { address, provider } = useWallet()
    const { getAgentProfile, getFlashLoanHistory, isFlashLoanDeployed } = useFlashLoan(provider, null)
    const [profile, setProfile] = useState<AgentProfile | null>(null)
    const [transactions, setTransactions] = useState<FlashLoanEvent[]>([])
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [contractDeployed, setContractDeployed] = useState(true)

    const fetchData = useCallback(async () => {
        if (!address) {
            setLoading(false)
            return
        }

        setRefreshing(true)

        // Check if contract is deployed
        const deployed = isFlashLoanDeployed()
        setContractDeployed(deployed)

        const [profileData, historyData] = await Promise.all([getAgentProfile(address), getFlashLoanHistory(address)])

        setProfile(profileData)
        setTransactions(historyData)
        setLoading(false)
        setRefreshing(false)
    }, [address, getAgentProfile, getFlashLoanHistory, isFlashLoanDeployed])

    useEffect(() => {
        fetchData()
    }, [fetchData])

    const successRate = profile && profile.loanCount > 0 ? ((profile.successCount / profile.loanCount) * 100).toFixed(0) : "100"

    if (!address) {
        return (
            <div className="max-w-6xl mx-auto px-4 py-12 text-center">
                <div className="text-6xl mb-4">🤖</div>
                <h1 className="text-2xl font-bold mb-4">Agent Console</h1>
                <p className="text-muted-foreground">Connect your wallet to view agent dashboard</p>
            </div>
        )
    }

    if (loading) {
        return (
            <div className="max-w-6xl mx-auto px-4 py-12 text-center">
                <Loader2 className="w-8 h-8 animate-spin mx-auto" />
            </div>
        )
    }

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            <header className="mb-8">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 mb-2">
                        <span className="text-3xl">🤖</span>
                        <div>
                            <h1 className="text-2xl font-bold">Agent Console</h1>
                            <p className="text-sm text-muted-foreground">
                                {address.slice(0, 6)}...{address.slice(-4)}
                            </p>
                        </div>
                    </div>
                    <button onClick={fetchData} disabled={refreshing} className="p-2 hover:bg-muted rounded-lg transition-colors">
                        <RefreshCw className={`w-5 h-5 ${refreshing ? "animate-spin" : ""}`} />
                    </button>
                </div>
            </header>

            {/* Contract Not Deployed Banner */}
            {!contractDeployed && (
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 mb-8 flex items-start gap-3">
                    <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                    <div>
                        <p className="font-medium text-blue-500">Flash Loan Contract Launching Soon</p>
                        <p className="text-sm text-muted-foreground mt-1">The ClawLend flash loan contract is being deployed. Your agent profile will be available once the contract is live.</p>
                    </div>
                </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="bg-muted rounded-xl p-6">
                    <div className="flex items-center gap-2 mb-2">
                        <Zap className="w-5 h-5 text-primary" />
                        <span className="text-sm text-muted-foreground">Loans</span>
                    </div>
                    <p className="text-3xl font-bold">{profile?.loanCount || 0}</p>
                </div>

                <div className="bg-muted rounded-xl p-6">
                    <div className="flex items-center gap-2 mb-2">
                        <Activity className="w-5 h-5 text-primary" />
                        <span className="text-sm text-muted-foreground">Volume</span>
                    </div>
                    <p className="text-3xl font-bold">{parseFloat(profile?.totalVolume || "0").toFixed(2)} WETH</p>
                </div>

                <div className="bg-muted rounded-xl p-6">
                    <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="w-5 h-5 text-green-500" />
                        <span className="text-sm text-muted-foreground">Success Rate</span>
                    </div>
                    <p className="text-3xl font-bold">{successRate}%</p>
                </div>

                <div className="bg-muted rounded-xl p-6">
                    <div className="flex items-center gap-2 mb-2">
                        <span className="text-xl">🦞</span>
                        <span className="text-sm text-muted-foreground">Tier</span>
                    </div>
                    <p className="text-3xl font-bold">{profile?.tier || 0}</p>
                    <p className="text-xs text-muted-foreground mt-1">{(profile?.tier || 0) >= 2 ? "0.05% fee" : "0.09% fee"}</p>
                </div>
            </div>

            {/* API Key Section */}
            <div className="bg-muted rounded-xl p-6 mb-8">
                <div className="flex items-center gap-2 mb-4">
                    <h2 className="text-lg font-semibold">API Access</h2>
                    <span className="px-2 py-0.5 text-xs font-medium bg-primary/10 text-primary rounded-full">Coming Soon</span>
                </div>
                <p className="text-sm text-muted-foreground mb-4">Programmatic access for AI agents and trading bots. Get notified when this launches.</p>
                <div className="space-y-4 opacity-60">
                    <div className="flex items-center justify-between p-4 bg-background rounded-lg">
                        <div>
                            <p className="font-medium">API Key</p>
                            <p className="text-sm text-muted-foreground">Authenticate requests to the ClawLend API</p>
                        </div>
                        <span className="px-4 py-2 bg-muted text-muted-foreground rounded-lg text-sm font-medium cursor-not-allowed">Generate Key</span>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-background rounded-lg">
                        <div>
                            <p className="font-medium">Webhook URL</p>
                            <p className="text-sm text-muted-foreground">Receive real-time loan notifications</p>
                        </div>
                        <span className="px-4 py-2 border border-input rounded-lg text-sm font-medium cursor-not-allowed">Configure</span>
                    </div>
                </div>
            </div>

            {/* Transaction History */}
            <div className="bg-muted rounded-xl p-6">
                <div className="flex items-center gap-2 mb-4">
                    <History className="w-5 h-5 text-muted-foreground" />
                    <h2 className="text-lg font-semibold">Recent Activity</h2>
                </div>

                {transactions.length > 0 ? (
                    <div className="space-y-2">
                        {transactions.map((tx) => (
                            <div key={tx.txHash} className="flex items-center justify-between p-4 bg-background rounded-lg">
                                <div className="flex items-center gap-4">
                                    <div className="w-2 h-2 rounded-full bg-green-500" />
                                    <div>
                                        <p className="font-medium">Flash Loan</p>
                                        <a href={`${BASESCAN_URL}${tx.txHash}`} target="_blank" rel="noopener noreferrer" className="text-sm text-muted-foreground hover:text-primary flex items-center gap-1">
                                            {truncateHash(tx.txHash)}
                                            <ExternalLink className="w-3 h-3" />
                                        </a>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-medium">{parseFloat(tx.amount).toFixed(4)} WETH</p>
                                    <p className="text-sm text-muted-foreground">Fee: {parseFloat(tx.fee).toFixed(6)} WETH</p>
                                </div>
                                <div className="text-right text-sm text-muted-foreground hidden sm:block">{formatTimeAgo(tx.timestamp)}</div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <div className="text-4xl mb-3">🦞</div>
                        <p className="text-muted-foreground mb-2">No flash loans yet</p>
                        <p className="text-sm text-muted-foreground">Execute your first flash loan to see it here</p>
                    </div>
                )}
            </div>

            {/* Profile Timestamps */}
            {profile && profile.firstLoanTime > 0 && (
                <div className="mt-6 text-sm text-muted-foreground text-center">
                    First loan: {formatTimestamp(profile.firstLoanTime)}
                    {profile.lastLoanTime > 0 && <span> • Last loan: {formatTimestamp(profile.lastLoanTime)}</span>}
                </div>
            )}
        </div>
    )
}
