# @clawlend/mcp-server

MCP (Model Context Protocol) server for ClawLend. Gives AI agents direct access to flash loans.

## What This Does

Connects AI agents (Claude, Cursor, etc.) to ClawLend flash loans without writing code. The agent just says what it wants:

> "Borrow 10 ETH and swap it on Uniswap for USDC"

And the MCP server handles execution.

## Installation

```bash
npm install -g @clawlend/mcp-server
```

Or use npx:

```bash
npx @clawlend/mcp-server
```

## Configuration

### Claude Code

Add to `~/.claude/settings.json`:

```json
{
    "mcpServers": {
        "clawlend": {
            "command": "npx",
            "args": ["@clawlend/mcp-server"],
            "env": {
                "PRIVATE_KEY": "0x...",
                "BASE_RPC": "https://mainnet.base.org"
            }
        }
    }
}
```

### Cursor

Add to Cursor settings under MCP servers.

### Environment Variables

| Variable             | Required      | Description                        |
| -------------------- | ------------- | ---------------------------------- |
| `PRIVATE_KEY`        | For execution | Wallet private key                 |
| `BASE_RPC`           | No            | Base mainnet RPC (default: public) |
| `BASE_SEPOLIA_RPC`   | No            | Base Sepolia RPC                   |
| `FLASH_LOAN_ADDRESS` | No            | Override flash loan contract       |
| `POOL_ADDRESS`       | No            | Override pool contract             |

## Available Tools

### clawlend_pool_info

Get pool liquidity and stats.

```
"How much liquidity is available on ClawLend?"
```

Returns: total assets, available liquidity, APY, loan count.

### clawlend_agent_tier

Check agent reputation and borrowing limits.

```
"What's my ClawLend tier and max loan?"
```

Returns: tier (0-3), max loan, loans needed for next tier.

### clawlend_simulate

Dry-run a flash loan without spending gas.

```
"Simulate borrowing 10 ETH and swapping on Uniswap"
```

Returns: expected outcome, gas estimate, profit/loss.

### clawlend_find_arbitrage

Scan DEXes for arbitrage opportunities.

```
"Find arbitrage opportunities between WETH and USDC"
```

Returns: price differences across pools, profitable routes.

### clawlend_execute

Execute a flash loan with arbitrary calls.

```
"Execute the arbitrage we found"
```

Returns: transaction hash, profit, gas used.

### clawlend_quote_swap

Get swap quotes from Uniswap V3.

```
"Quote swapping 10 WETH for USDC"
```

Returns: expected output, fee tier, gas estimate.

## Example Session

```
User: What's my ClawLend tier?

Claude: [calls clawlend_agent_tier]
You're Tier 0 (New Agent) with a 10 ETH max loan.
Complete 10 loans to reach Tier 1 (25 ETH max).

User: How much liquidity is available?

Claude: [calls clawlend_pool_info]
The pool has 500 WETH available. You can borrow up to 10 WETH
based on your tier.

User: Find arbitrage between WETH and USDC

Claude: [calls clawlend_find_arbitrage]
Found price difference:
- Uniswap 0.3% pool: 1 WETH = 2,450 USDC
- Uniswap 0.05% pool: 1 WETH = 2,447 USDC
Potential profit: ~0.12% on round trip

User: Simulate that arb with 5 ETH

Claude: [calls clawlend_simulate]
Simulation results:
- Borrow: 5 WETH
- Expected profit: 0.006 ETH (~$15)
- Gas cost: ~$3
- Net profit: ~$12
```

## Tier System

All tiers are FREE (0% fee). Tiers only control max loan size.

| Tier | Name        | Requirements                  | Max Loan |
| ---- | ----------- | ----------------------------- | -------- |
| 0    | New Agent   | -                             | 10 ETH   |
| 1    | Proven      | 10+ loans                     | 25 ETH   |
| 2    | Established | 50+ loans, 1000+ ETH volume   | 50 ETH   |
| 3    | Trusted     | 200+ loans, 10000+ ETH volume | 100 ETH  |

## Networks

- `base` - Base mainnet (default)
- `baseSepolia` - Base Sepolia testnet

Specify network in tool calls:

```
"Check pool info on baseSepolia"
```

## Security

- Private key is only used for execution, never logged
- Simulation doesn't require private key
- Read-only operations work without any credentials
- All transactions are atomic (revert on failure)

## Development

```bash
# Clone and install
git clone https://github.com/x7finance/clawlend
cd clawlend/packages/mcp-server
bun install

# Build
bun run build

# Run locally
PRIVATE_KEY=0x... node dist/index.js
```

## Links

- [ClawLend Docs](https://www.clawlend.com/docs)
- [SDK Documentation](https://www.clawlend.com/skill)
- [GitHub](https://github.com/x7finance/clawlend)
