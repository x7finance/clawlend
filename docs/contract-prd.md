# ClawLend Flash Loan Contract PRD

## Version 1.0 | Smart Contract Specification

---

## Executive Summary

This document specifies the smart contract architecture for the ClawLend flash loan system. The contract acts as an interface layer on top of the existing X7 Finance lending pool, enabling flash loan functionality while maintaining the security guarantees of the underlying protocol.

**Key Decisions:**

- Leverage existing X7 lending pool ($300K+ TVL) rather than creating new liquidity
- Support WETH only for MVP (expand to USDC post-launch)
- Atomic execution with mandatory callback pattern
- On-chain reputation tracking for future credit products

---

## Contract Architecture

### Core Contracts

```
ClawLendFlashLoan (Main Contract)
├── X7LendingPool (External - 0x4eE199B7DFED6B96402623BdEcf2B1ae2f3750Dd)
├── FeeSplitter (Internal)
├── ReputationTracker (Internal)
└── EmergencyPause (Access Control)
```

### Contract Addresses (Base Mainnet)

| Contract          | Address                                      | Notes            |
| ----------------- | -------------------------------------------- | ---------------- |
| X7 Lending Pool   | `0x4eE199B7DFED6B96402623BdEcf2B1ae2f3750Dd` | Existing, $300K+ |
| WETH              | `0x4200000000000000000000000000000000000006` | Base canonical   |
| ClawLend (Deploy) | TBD                                          | This PRD         |

---

## Interface Specification

### IClawLend

```solidity
interface IClawLend {
    /// @notice Execute a flash loan
    /// @param receiver Contract that receives and must repay the loan
    /// @param token Token to borrow (WETH for MVP)
    /// @param amount Amount to borrow
    /// @param data Arbitrary data passed to receiver callback
    function flashLoan(
        address receiver,
        address token,
        uint256 amount,
        bytes calldata data
    ) external;

    /// @notice Get current fee (in basis points)
    function fee() external view returns (uint256);

    /// @notice Get max available for flash loan
    function maxFlashLoan(address token) external view returns (uint256);

    /// @notice Get fee for specific amount
    function flashFee(address token, uint256 amount) external view returns (uint256);
}
```

### IClawLendBorrower (Callback Interface)

```solidity
interface IClawLendBorrower {
    /// @notice Called by ClawLend after loan is transferred
    /// @param initiator Original caller of flashLoan
    /// @param token Token borrowed
    /// @param amount Amount borrowed
    /// @param fee Fee amount (already added to repayment)
    /// @param data Original data passed to flashLoan
    /// @return Must return keccak256("IClawLendBorrower.onFlashLoan")
    function onFlashLoan(
        address initiator,
        address token,
       256 amount,
        uint256 fee,
        bytes calldata data
    ) external returns (bytes32);
}
```

---

## State Variables

```solidity
// Constants
uint256 public constant FEE_BPS = 9;              // 0.09% = 9 basis points
uint256 public constant FEE_DISCOUNT_BPS = 5;     // 0.05% for 100+ loans
uint256 public constant DISCOUNT_THRESHOLD = 100; // Loan count for discount
uint256 public constant BPS_DENOMINATOR = 10000;  // 100% = 10000 bps
bytes32 public constant CALLBACK_SUCCESS = keccak256("IClawLendBorrower.onFlashLoan");

// Immutables
address public immutable LENDING_POOL;    // X7 pool
address public immutable TREASURY;        // ClawLend treasury (20%)
address public immutable X7_ECOSYSTEM;    // X7 splitter (10%)

// State
mapping(address => uint256) public loanCount;     // Agent loan count
mapping(address => uint256) public totalVolume;   // Agent total volume
bool public paused;
```

---

## Functions

### flashLoan

**Purpose:** Main entry point for flash loans

**Flow:**

1. Validate not paused, token supported, amount > 0, amount <= available
2. Calculate fee based on agent's loan count
3. Pull funds from X7 lending pool
4. Transfer to receiver
5. Call `onFlashLoan` on receiver
6. Verify callback returned correct magic value
7. Pull repayment (amount + fee) from receiver
8. Return funds + fee share to X7 pool
9. Split fee: 70% pool, 20% treasury, 10% X7 ecosystem
10. Update reputation tracking
11. Emit event

**Reverts:**

- `Paused()`
- `UnsupportedToken()`
- `InvalidAmount()`
- `ExceedsMaxLoan()`
- `CallbackFailed()`
- `RepaymentFailed()`

**Events:**

```solidity
event FlashLoan(
    address indexed initiator,
    address indexed receiver,
    address indexed token,
    uint256 amount,
    uint256 fee,
    uint256 timestamp
);
```

### maxFlashLoan

**Purpose:** Query available liquidity

**Returns:** Minimum of:

- X7 pool available liquidity
- 33% of total pool (safety cap)

### flashFee

**Purpose:** Calculate fee for amount

**Logic:**

```solidity
if (loanCount[borrower] >= DISCOUNT_THRESHOLD) {
    return (amount * FEE_DISCOUNT_BPS) / BPS_DENOMINATOR;
}
return (amount * FEE_BPS) / BPS_DENOMINATOR;
```

---

## Reputation System

### Data Tracked

```solidity
struct AgentProfile {
    uint256 loanCount;      // Total loans executed
    uint256 totalVolume;    // Total WETH borrowed (wei)
    uint256 successCount;   // Successful repayments
    uint256 firstLoanTime;  // Timestamp of first loan
    uint256 lastLoanTime;   // Timestamp of most recent loan
}

mapping(address => AgentProfile) public agents;
```

### Query Functions

```solidity
function getAgentProfile(address agent) external view returns (AgentProfile memory);
function getAgentTier(address agent) external view returns (uint256);
// Tier 0: 0 loans, Tier 1: 1-99 loans, Tier 2: 100+ loans
```

---

## Security Considerations

### Reentrancy Protection

- Use Checks-Effects-Interactions pattern
- No external calls before state updates (except callback which is required)

### Callback Validation

- Must return exact `keccak256("IClawLendBorrower.onFlashLoan")`
- Reverts if wrong return value

### Repayment Verification

- Use `transferFrom` to pull repayment
- Verify balance before and after
- Revert if repayment insufficient

### Access Control

- `onlyOwner`: Pause/unpause, update treasury
- No admin ability to steal funds
- No upgradeability (simple = secure)

### Pause Mechanism

- Emergency pause stops new flash loans
- Existing positions unaffected (flash loans are atomic)
- Only owner can pause/unpause

---

## Gas Optimization

### Storage

- Pack `AgentProfile` struct efficiently
- Use `immutable` for addresses
- Cache storage reads in memory

### Operations

- Batch transfers where possible
- Minimize external calls
- Use `calldata` for external function parameters

### Estimated Gas

- Flash loan execution: ~120k gas
- Reputation update: ~5k gas (warm storage)
- Fee split: ~15k gas

**Total: ~140k gas per flash loan**

---

## Deployment Checklist

### Pre-Deployment

- [ ] Audit by reputable firm
- [ ] Testnet deployment on Base Sepolia
- [ ] Integration tests with X7 pool
- [ ] Fuzz testing for edge cases
- [ ] Gas optimization review

### Deployment Parameters

```solidity
constructor(
    address _lendingPool,    // 0x4eE199B7DFED6B96402623BdEcf2B1ae2f3750Dd
    address _treasury,       // ClawLend treasury
    address _x7Ecosystem,    // X7 ecosystem splitter
    address _weth            // 0x4200000000000000000000000000000000000006
)
```

### Post-Deployment

- [ ] Verify on Basescan
- [ ] Update frontend with deployed address
- [ ] Set up monitoring/alerts
- [ ] Create agent documentation
- [ ] Announce to Moltbook community

---

## Future Enhancements

### Phase 2: Multi-Asset

- Add USDC support
- Add USDT support
- Dynamic asset approval via governance

### Phase 3: Advanced Features

- Multi-hop flash loans (borrow A, swap to B, repay A)
- Flash loan batching (multiple assets in one tx)
- Gas sponsorship (pay gas in borrowed token)

### Phase 4: Credit Products

- Use reputation for micro loans
- Term-based lending with reputation collateral
- Credit delegation (allow others to borrow against your rep)

---

## Appendix: Reference Implementations

### Similar Protocols

- Aave V3 Flash Loans
- Uniswap V3 Flash Swaps
- MakerDAO Flash Mint
- Balancer Flash Loans

### Key Differences

- Built for agents (reputation tracking)
- Volume-based fee discounts
- Leverages existing liquidity (no bootstrapping)
- Simpler architecture (single asset MVP)

---

_Document Version: 1.0_
_Last Updated: January 31, 2026_
_Author: ClawLend Team_
