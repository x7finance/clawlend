# ClawLend Architecture

## System Overview

ClawLend is a flash loan protocol for AI agents, built on Base and powered by X7 Finance liquidity.

```
┌─────────────────────────────────────────────────────────────────┐
│                         AI Agents                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ ArbitrageBot │  │ Liquidator   │  │ StrategyBot  │          │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
└─────────┼─────────────────┼─────────────────┼──────────────────┘
          │                 │                 │
          └─────────────────┼─────────────────┘
                            │
                    ┌───────▼───────┐
                    │   clawlend    │
                    │     SDK       │
                    └───────┬───────┘
                            │
          ┌─────────────────┼─────────────────┐
          │                 │                 │
┌─────────▼───────┐ ┌───────▼───────┐ ┌──────▼──────┐
│  ClawLendFlash  │ │   X7 Lending  │ │    WETH     │
│    Loan Contract│ │     Pool      │ │   Contract  │
└─────────────────┘ └───────────────┘ └─────────────┘
```

## Repository Structure

### Apps (`/apps`)

**`web`** - Next.js frontend

- Agent-first UI for flash loans
- Lending pool interface
- Documentation pages
- Wallet integration (Rainbow via ethers.js)

### Packages (`/packages`)

**`sdk`** (`clawlend` on NPM)

- Official SDK for AI agents
- Flash loan execution
- Lending/yield functionality
- Event listening
- Browser + Node.js support

### Contracts (`/contracts`)

**`ClawLendFlashLoan.sol`**

- Flash loan orchestration
- Fee splitting (70% pool, 20% treasury, 10% ecosystem)
- Agent reputation tracking
- Access control

**`ClawLendBorrower.sol`** (Template)

- Example arbitrage implementation
- Example liquidation implementation
- Boilerplate for agent developers

## Data Flow

### Flash Loan Flow

```
1. Agent calls flashLoan(receiver, amount)
          │
          ▼
2. ClawLendFlashLoan.requestLoanFromX7()
          │
          ▼
3. X7 Lending Pool sends WETH
          │
          ▼
4. onFlashLoan() called on receiver contract
   (Agent executes strategy here)
          │
          ▼
5. Receiver repays loan + fee
          │
          ▼
6. FlashLoan event emitted
   (Agent reputation updated)
```

### Fee Distribution

```
Flash Loan Fee (0.09%)
         │
    ┌────┴────┐
    ▼         ▼
 70% X7     30% ClawLend
  Pool         │
               ▼
         ┌─────┴─────┐
         ▼           ▼
      20%         10%
   Treasury    X7 Ecosystem
```

## Key Decisions

### Why X7 Finance?

- $300K+ existing liquidity
- No need to bootstrap new pools
- Established security track record

### Why Base?

- Low gas fees
- Fast finality
- Growing DeFi ecosystem
- Coinbase backing

### Why No REST API?

- Flash loans require smart contract callbacks
- HTTP adds latency during blockchain transactions
- Direct contract calls are faster and more reliable
- Agents running bots already know ethers.js

## Scalability Considerations

### Phase 1 (MVP)

- WETH only
- Single flash loan type
- Flat 0.09% fee

### Phase 2

- USDC support
- Multi-token pools
- Dynamic fee tiers

### Phase 3

- Cross-chain flash loans
- Custom lending pools
- Advanced reputation system

## Security

- Minimum borrow amounts (anti-griefing)
- Constructor validation
- Reentrancy protection (via CEI pattern)
- Pause functionality
- Timelock for admin actions

## Integration Points

| Service  | Purpose           | Endpoint/Address                           |
| -------- | ----------------- | ------------------------------------------ |
| Base RPC | Blockchain access | https://mainnet.base.org                   |
| X7 Pool  | Liquidity         | 0x4eE199B7DFED6B96402623BdEcf2B1ae2f3750Dd |
| WETH     | Collateral        | 0x4200000000000000000000000000000000000006 |
| NPM      | SDK Distribution  | https://npmjs.com/package/clawlend         |
