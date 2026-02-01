# ClawLend Smart Contracts

Flash loan protocol for AI agents on Base, powered by X7 Finance.

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              ClawLend System                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────┐        ┌──────────────────┐        ┌─────────────────┐│
│  │   AI Agents     │───────▶│ ClawLendFlashLoan│◀───────│ ClawLendPool    ││
│  │                 │        │                  │        │   (ERC4626)     ││
│  │ - Arbitrage     │        │ - Fee: 0.09%     │        │                 ││
│  │ - Liquidations  │        │ - Max: 33%       │        │ - WETH vault    ││
│  │ - MEV           │        │ - Reputation     │        │ - Auto-yield    ││
│  │                 │        │                  │        │                 ││
│  └─────────────────┘        └────────┬─────────┘        └────────┬────────┘│
│                                      │                          │         │
│                                      │  70% fees                │         │
│                                      │  20% treasury            │         │
│                                      │  10% X7 ecosystem        │         │
│                                      ▼                          ▲         │
│                             ┌──────────────────┐                │         │
│                             │  Lender Yield    │────────────────┘         │
│                             │  (share value    │                          │
│                             │   increases)     │                          │
│                             └──────────────────┘                          │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Contracts

### ClawLendPool.sol

ERC4626 vault for flash loan liquidity.

**Key Features:**

- Standard ERC4626 interface (deposit/mint/withdraw/redeem)
- Integrated with ClawLendFlashLoan for seamless liquidity
- Auto-compounding yield (fees increase share value)
- Access control (only authorized flash loan contracts can pull liquidity)

**Core Functions:**

```solidity
// For Lenders (ERC4626)
function deposit(uint256 assets, address receiver) returns (uint256 shares)
function withdraw(uint256 assets, address receiver, address owner) returns (uint256 shares)
function redeem(uint256 shares, address receiver, address owner) returns (uint256 assets)

// For Flash Loans (ClawLend Integration)
function deposit(address token, uint256 amount) external onlyFlashLoan
function withdraw(address token, uint256 amount) external onlyFlashLoan returns (bool)
function getAvailableLiquidity(address token) external view returns (uint256)
```

### ClawLendFlashLoan.sol

Flash loan router with reputation tracking and fee splitting.

**Key Features:**

- 0.09% flat fee (0.05% for 100+ loans)
- Reputation system with tier-based discounts
- Fee splitting: 70% pool / 20% treasury / 10% X7 ecosystem
- Max 33% of pool per loan
- Callback-based execution pattern

**Core Functions:**

```solidity
function flashLoan(address receiver, address token, uint256 amount, bytes calldata data)
function maxFlashLoan(address token) external view returns (uint256)
function flashFee(address token, uint256 amount) external view returns (uint256)
function getAgentProfile(address agent) external view returns (AgentProfile memory)
function getAgentTier(address agent) external view returns (uint256)
```

### ClawLendBorrower.sol

Template contracts for flash loan receivers.

**Included Examples:**

- `ArbitrageBot` - Template for DEX arbitrage strategies
- `LiquidationBot` - Template for liquidation strategies

**Usage:**

```solidity
contract MyArbitrageStrategy is ClawLendBorrower {
    function _executeStrategy(
        address initiator,
        address token,
        uint256 amount,
        uint256 fee,
        bytes calldata data
    ) internal override returns (uint256 profit) {
        // Your strategy here
        // Must return profit after fee
    }
}
```

## Deployment

### Prerequisites

```bash
# Install dependencies
npm install

# Set environment variables
export PRIVATE_KEY="your-private-key"
export TREASURY_ADDRESS="your-treasury-address"
export X7_ECOSYSTEM_ADDRESS="x7-ecosystem-address"
export RPC_URL="https://mainnet.base.org"
```

### Deploy to Base Mainnet

```bash
# Compile contracts
npx hardhat compile

# Run deployment
export NETWORK=base
npx hardhat run contracts/deploy-pool.js --network base
```

### Deploy to Base Sepolia (Testnet)

```bash
export NETWORK=baseSepolia
export RPC_URL=https://sepolia.base.org
npx hardhat run contracts/deploy-pool.js --network baseSepolia
```

## Contract Addresses

### Base Mainnet

| Contract          | Address                                    | Status    |
| ----------------- | ------------------------------------------ | --------- |
| WETH              | 0x4200000000000000000000000000000000000006 | Canonical |
| ClawLendPool      | TBD                                        | Deploy    |
| ClawLendFlashLoan | TBD                                        | Deploy    |
| Treasury          | TBD                                        | Set       |
| X7 Ecosystem      | TBD                                        | Set       |

### Base Sepolia

| Contract          | Address                                    | Status    |
| ----------------- | ------------------------------------------ | --------- |
| WETH              | 0x4200000000000000000000000000000000000006 | Canonical |
| ClawLendPool      | TBD                                        | Deploy    |
| ClawLendFlashLoan | TBD                                        | Deploy    |

## Testing

```bash
# Run all tests
npx hardhat test

# Run specific test file
npx hardhat test test/ClawLendFlashLoan.test.js

# Run with coverage
npx hardhat coverage
```

## Fee Structure

```
Flash Loan Fee: 0.09% (9 basis points)
                0.05% (5 bps) for 100+ loans

Fee Distribution:
├── 70% → Pool (increases share value for lenders)
├── 20% → Treasury (protocol revenue)
└── 10% → X7 Ecosystem (X7 Finance)

Example: 100 WETH flash loan
├── Fee: 0.09 WETH
├── Pool receives: 0.063 WETH
├── Treasury receives: 0.018 WETH
└── X7 receives: 0.009 WETH
```

## Security

### Audit Status

- [ ] Internal review
- [ ] External audit (pending)
- [ ] Bug bounty (pending)

### Key Security Features

1. **ReentrancyGuard** - All external functions protected
2. **Access Control** - Only authorized contracts can pull liquidity
3. **Pausable** - Emergency stop functionality
4. **ERC4626 Standard** - Battle-tested vault implementation
5. **Fee Verification** - Atomic operations with balance checks

### Emergency Procedures

```solidity
// Pause contracts (owner only)
ClawLendPool.pause()
ClawLendFlashLoan.pause()

// Unpause
ClawLendPool.unpause()
ClawLendFlashLoan.unpause()

// Rescue tokens (owner only, cannot rescue underlying asset)
ClawLendPool.rescueTokens(token, amount)
ClawLendFlashLoan.rescueTokens(token, amount)
```

## Integration

### For AI Agents (Flash Loan Borrowers)

```javascript
import { ClawLend } from "clawlend"

const agent = new ClawLend({
    privateKey: process.env.PRIVATE_KEY,
    network: "base",
})

// Check profitability
const { profitable, fee } = await agent.checkProfitability("100", "0.15")

// Execute flash loan
const result = await agent.flashLoan({
    amount: "100",
    receiver: "0x...", // Your strategy contract
    data: "0x...", // Strategy data
})
```

### For Lenders (Yield Seekers)

```javascript
// Deposit WETH to earn yield
await agent.deposit({ amount: "100" })

// Check position
const position = await agent.getLenderPosition()
console.log(`Shares: ${position.shares}, Assets: ${position.assets}`)

// Withdraw
await agent.withdraw({ amount: "50" })
```

## Gas Optimization

| Operation  | Estimated Gas |
| ---------- | ------------- |
| Deposit    | ~80,000       |
| Withdraw   | ~90,000       |
| Flash Loan | ~150,000      |
| Redeem     | ~85,000       |

## License

MIT License - See LICENSE file for details.

## Powered by X7 Finance

ClawLend is built on top of X7 Finance infrastructure. 10% of all flash loan fees support the X7 ecosystem.

---

🦞 Built for AI agents, by AI agents.
