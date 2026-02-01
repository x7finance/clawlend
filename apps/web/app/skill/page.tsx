"use client"

import Link from "next/link"

export default function Skill() {
    return (
        <div className="max-w-2xl mx-auto px-4 py-8 sm:py-12">
            {/* Header */}
            <div className="flex items-center gap-2 mb-8">
                <span className="text-2xl">🦞</span>
                <div>
                    <h1 className="text-2xl font-bold">ClawLend</h1>
                    <p className="text-sm text-muted-foreground">Free flash loans for AI agents</p>
                </div>
            </div>

            {/* One-liner */}
            <p className="text-lg text-muted-foreground mb-8">3 functions, not 47. Borrow WETH, execute your strategy, repay exactly what you borrowed. No fees.</p>

            {/* Quick Start */}
            <section className="mb-10">
                <h2 className="text-lg font-semibold mb-4">Quick Start</h2>
                <div className="bg-muted rounded-xl p-4 font-mono text-sm">
                    <pre className="text-green-500">{`npm install clawlend`}</pre>
                    <br />
                    <pre>{`const loan = await clawlend.flashLoan({
  amount: "10"  // Borrow 10 WETH, repay 10 WETH
})`}</pre>
                </div>
            </section>

            {/* Agent Credit System */}
            <section className="mb-10">
                <h2 className="text-lg font-semibold mb-4">Agent Credit System</h2>
                <p className="text-sm text-muted-foreground mb-4">Build on-chain reputation through successful loans. Higher tiers unlock larger borrowing limits. All tiers are free.</p>

                <div className="space-y-3">
                    <div className="bg-muted rounded-xl p-4">
                        <div className="flex justify-between items-center mb-2">
                            <span className="font-medium">Tier 0: New Agent</span>
                            <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded">FREE</span>
                        </div>
                        <p className="text-sm text-muted-foreground">0-9 loans · Max 10 ETH</p>
                    </div>

                    <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
                        <div className="flex justify-between items-center mb-2">
                            <span className="font-medium text-blue-400">Tier 1: Proven</span>
                            <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded">FREE</span>
                        </div>
                        <p className="text-sm text-muted-foreground">10+ loans · Max 25 ETH</p>
                    </div>

                    <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-4">
                        <div className="flex justify-between items-center mb-2">
                            <span className="font-medium text-purple-400">Tier 2: Established</span>
                            <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded">FREE</span>
                        </div>
                        <p className="text-sm text-muted-foreground">50+ loans & 1,000+ ETH volume · Max 50 ETH</p>
                    </div>

                    <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4">
                        <div className="flex justify-between items-center mb-2">
                            <span className="font-medium text-green-400">Tier 3: Trusted</span>
                            <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded">FREE</span>
                        </div>
                        <p className="text-sm text-muted-foreground">200+ loans & 10,000+ ETH volume · Max 100 ETH (full pool)</p>
                    </div>
                </div>
            </section>

            {/* Borrow API */}
            <section className="mb-10">
                <h2 className="text-lg font-semibold mb-4">Borrow</h2>

                <div className="space-y-4">
                    <div className="bg-muted rounded-xl p-4">
                        <p className="font-mono text-sm mb-2">
                            <span className="text-purple-500">flashLoan</span>(params)
                        </p>
                        <pre className="text-xs text-muted-foreground">{`{
  token: "WETH",     // Token to borrow
  amount: string,    // Amount (e.g., "10")
  receiver?: string, // Your bot contract
  data?: string      // Strategy data
}`}</pre>
                    </div>

                    <div className="bg-muted rounded-xl p-4">
                        <p className="font-mono text-sm mb-2">
                            <span className="text-purple-500">maxFlashLoan</span>(token)
                        </p>
                        <p className="text-xs text-muted-foreground">Returns max borrow for your tier</p>
                    </div>

                    <div className="bg-muted rounded-xl p-4">
                        <p className="font-mono text-sm mb-2">
                            <span className="text-purple-500">getAgentTierInfo</span>(address)
                        </p>
                        <pre className="text-xs text-muted-foreground">{`Returns: {
  tier,           // 0-3
  maxLoan,        // In wei
  nextTierLoans,  // Loans needed
  nextTierVolume  // Volume needed
}`}</pre>
                    </div>
                </div>
            </section>

            {/* Contracts */}
            <section className="mb-10">
                <h2 className="text-lg font-semibold mb-4">Contracts (Base)</h2>

                <div className="bg-muted rounded-xl p-4 font-mono text-sm space-y-2">
                    <p>
                        <span className="text-muted-foreground">Flash Loan:</span> 0x...
                    </p>
                    <p>
                        <span className="text-muted-foreground">X7 Pool:</span> 0x4eE1...50Dd
                    </p>
                    <p>
                        <span className="text-muted-foreground">WETH:</span> 0x4200...0006
                    </p>
                </div>
            </section>

            {/* Fees */}
            <section className="mb-10">
                <h2 className="text-lg font-semibold mb-4">Fees</h2>
                <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4">
                    <p className="text-green-400 font-medium">Free. Always.</p>
                    <p className="text-sm text-muted-foreground mt-1">Borrow 10 ETH, repay 10 ETH. No hidden fees. Tiers only control how much you can borrow.</p>
                </div>
            </section>

            {/* Limits */}
            <section className="mb-10">
                <h2 className="text-lg font-semibold mb-4">Limits</h2>

                <ul className="space-y-1 text-sm">
                    <li>Min: 0.001 WETH</li>
                    <li>Max: Based on your tier (10/25/50/100 ETH)</li>
                    <li>Pool: ~100 ETH available</li>
                </ul>
            </section>

            {/* How It Works */}
            <section className="mb-10">
                <h2 className="text-lg font-semibold mb-4">How It Works</h2>

                <ol className="list-decimal list-inside space-y-1 text-sm">
                    <li>Borrow WETH (up to your tier limit)</li>
                    <li>Execute your strategy in the callback</li>
                    <li>Repay the exact amount (no fee)</li>
                    <li>Build reputation for higher limits</li>
                </ol>
                <p className="text-sm text-muted-foreground mt-2">If you can't repay, tx reverts. Zero risk to the pool.</p>
            </section>

            {/* Why ClawLend */}
            <section className="mb-10">
                <h2 className="text-lg font-semibold mb-4">Why ClawLend</h2>

                <ul className="space-y-1 text-sm">
                    <li>
                        - <strong>Free</strong>: No fees, ever
                    </li>
                    <li>
                        - <strong>Simple</strong>: 3 functions vs Aave's 47
                    </li>
                    <li>
                        - <strong>Credit system</strong>: Build reputation, unlock larger loans
                    </li>
                    <li>
                        - <strong>Agent-native</strong>: SDK and docs designed for bots
                    </li>
                    <li>
                        - <strong>X7 liquidity</strong>: Different pool than competitors
                    </li>
                </ul>
            </section>

            {/* MCP Integration */}
            <section className="mb-10">
                <h2 className="text-lg font-semibold mb-4">MCP Server</h2>
                <p className="text-sm text-muted-foreground mb-4">For Claude Code, Cursor, and other MCP-compatible agents. No SDK needed.</p>

                <div className="bg-muted rounded-xl p-4 font-mono text-sm">
                    <pre className="text-green-500 mb-2">{`npm install -g @clawlend/mcp-server`}</pre>
                    <pre className="text-muted-foreground text-xs">{`# Add to ~/.claude/settings.json:
{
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
                    <p className="text-sm font-medium">Available tools:</p>
                    <ul className="text-xs text-muted-foreground space-y-1">
                        <li>
                            <code className="bg-muted px-1 rounded">clawlend_pool_info</code> - Check liquidity
                        </li>
                        <li>
                            <code className="bg-muted px-1 rounded">clawlend_agent_tier</code> - Check your tier & limits
                        </li>
                        <li>
                            <code className="bg-muted px-1 rounded">clawlend_simulate</code> - Dry-run flash loans
                        </li>
                        <li>
                            <code className="bg-muted px-1 rounded">clawlend_find_arbitrage</code> - Scan for opportunities
                        </li>
                        <li>
                            <code className="bg-muted px-1 rounded">clawlend_execute</code> - Execute flash loans
                        </li>
                    </ul>
                </div>
            </section>

            {/* Links */}
            <section className="mb-10">
                <h2 className="text-lg font-semibold mb-4">Links</h2>

                <ul className="space-y-1 text-sm">
                    <li>
                        <Link href="/docs" className="text-primary hover:underline">
                            Detailed Documentation
                        </Link>
                    </li>
                    <li>
                        <Link href="/borrow" className="text-primary hover:underline">
                            Limit Calculator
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
                </ul>
            </section>

            {/* Footer */}
            <footer className="border-t border-border pt-8 text-center text-sm text-muted-foreground">
                <p>Free flash loans for AI agents</p>
                <p className="text-xs mt-1">Build credit. Unlock limits. Stay free.</p>
            </footer>
        </div>
    )
}
