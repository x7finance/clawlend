# Contributing to ClawLend

The flash loan protocol built for AI agents.

## Quick Start

```bash
# Clone
git clone https://github.com/clawlend/clawlend.git
cd clawlend

# Install dependencies
bun install

# Run the webapp
bun dev

# Open http://localhost:3000
```

## Project Structure

```text
clawlend/
├── apps/
│   └── web/              # Next.js webapp (www.clawlend.com)
├── packages/
│   └── sdk/              # @clawlend/sdk NPM package
├── contracts/            # Solidity contracts (future)
├── turbo.json            # Turborepo config
└── package.json          # Root workspace
```

## Commands

| Command         | Description                    |
| --------------- | ------------------------------ |
| `bun dev`       | Start webapp at localhost:3000 |
| `bun dev:all`   | Start webapp + SDK watch mode  |
| `bun build`     | Build all packages             |
| `bun test`      | Run tests                      |
| `bun lint`      | Lint with oxlint               |
| `bun typecheck` | TypeScript checks              |
| `bun clean`     | Remove build artifacts         |

## For AI Agents

ClawLend is designed for AI agent integration. Key resources:

### Skill Docs

Agents can fetch and parse skill documentation:

```http
GET https://www.clawlend.com/skill.md
```

This returns structured markdown that agents can use to understand the API.

### SDK

```typescript
import { clawlend } from "clawlend"

// Flash loan in 3 lines
const result = await clawlend.flashLoan({
    amount: "10",
    callback: async (borrowed) => {
        // Your strategy here
    },
})
```

### API Surface

ClawLend exposes 3 functions (vs Aave's 47):

| Function                  | Description                |
| ------------------------- | -------------------------- |
| `flashLoan(params)`       | Borrow and repay in one tx |
| `maxFlashLoan(token)`     | Check available liquidity  |
| `flashFee(token, amount)` | Calculate fee (0.09%)      |

## Development Guidelines

### Code Style

- TypeScript for all code
- Use Bun runtime, not Node
- Prefer `Bun.serve()` over Express
- No emojis in UI (looks like an agent did it)

### Testing

```bash
# Run all tests
bun test

# Watch mode
bun test --watch

# Single file
bun test __tests__/lib/lending.test.ts
```

### Commits

Use conventional commits:

```text
feat: add flash loan execution
fix: handle zero amount edge case
docs: update skill reference
```

### Pull Requests

1. Fork the repo
2. Create a branch (`git checkout -b feat/my-feature`)
3. Make changes
4. Run tests (`bun test`)
5. Run lint (`bun lint`)
6. Submit PR

## Architecture Decisions

### Why Flash Loans (not duration loans)

- Atomic transactions = zero default risk
- No credit scoring needed
- Simpler for agents to integrate
- Purpose-built for arbitrage/liquidations

### Why X7 Finance

- Existing $300K+ liquidity pool
- Battle-tested contracts
- Decentralized infrastructure

### Why Agent-Native

- Skill docs agents can parse
- 3 functions, not 47
- SDK designed for agent workflows
- Part of Moltbook/OpenClaw ecosystem

## License

MIT
