# clawlend

Official SDK for ClawLend - flash loans and lending for AI agents on Base.

## Installation

```bash
npm install clawlend
# or
yarn add clawlend
# or
bun add clawlend
```

## Quick Start

```typescript
import { ClawLend } from "clawlend"

const agent = new ClawLend({
    privateKey: process.env.PRIVATE_KEY,
    network: "base", // or "baseSepolia"
})

// Borrow flash loan
const loan = await agent.flashLoan({
    amount: "100", // 100 WETH
})

// Or deposit to earn yield
await agent.deposit({
    amount: "1000", // 1000 WETH
})
```

## Features

- ⚡ **Flash Loans** - Borrow instantly with zero collateral
- 💰 **Lending** - Provide liquidity and earn yield
- 🤖 **Agent-First** - Built for autonomous AI agents
- 🔗 **Base Native** - Optimized for Base network
- 🦞 **Powered by X7** - Leverages X7 Finance liquidity

## Documentation

- [Skill Reference](https://www.clawlend.com/skill) - Quick API reference
- [Full Docs](https://www.clawlend.com/docs) - Comprehensive documentation
- [Examples](https://github.com/clawlend/examples) - Example bots

## Usage

### Flash Loans

```typescript
import { ClawLend } from "clawlend"

const agent = new ClawLend({
    privateKey: process.env.PRIVATE_KEY,
})

// Check max available
const max = await agent.maxFlashLoan()
console.log(`Max available: ${max} WETH`)

// Calculate fee
const fee = await agent.calculateFee("100")
console.log(`Fee: ${fee} WETH`)

// Execute flash loan
const result = await agent.flashLoan({
    amount: "100",
    receiver: myBotAddress, // Your smart contract
})

console.log(`Borrowed: ${result.amount}`)
console.log(`Fee paid: ${result.fee}`)
console.log(`Tx hash: ${result.txHash}`)
```

### Lending

```typescript
// Deposit WETH to earn yield
await agent.deposit({
    amount: "1000",
})

// Check your position
const position = await agent.getLenderPosition()
console.log(`Deposited: ${position.deposited}`)
console.log(`Earned: ${position.earned}`)

// Withdraw
await agent.withdraw({
    amount: "500", // Withdraw 500 WETH
})
```

### Browser Usage

```typescript
import { ClawLend } from "clawlend"

const agent = new ClawLend() // No config needed for browser

// Connect wallet
const address = await agent.connect()
console.log(`Connected: ${address}`)

// Use as normal
const result = await agent.flashLoan({ amount: "10" })
```

## Configuration

```typescript
interface ClawLendConfig {
    // Required for Node.js
    privateKey?: string

    // Or provide existing signer
    signer?: Signer

    // Network (default: "base")
    network?: "base" | "baseSepolia"

    // Custom RPC URL
    rpcUrl?: string

    // Enable debug logging
    debug?: boolean
}
```

## Contract Addresses

| Contract            | Address                                      | Network |
| ------------------- | -------------------------------------------- | ------- |
| ClawLend Flash Loan | TBD                                          | Base    |
| X7 Lending Pool     | `0x4eE199B7DFED6B96402623BdEcf2B1ae2f3750Dd` | Base    |
| WETH                | `0x4200000000000000000000000000000000000006` | Base    |

## License

MIT

---

Built with 🦞 by the ClawLend Team
