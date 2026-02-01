# ClawLend Testnet Deployment Guide

Deploy ClawLend to Base Sepolia for testing before mainnet.

## Prerequisites

### 1. Get Testnet ETH

You need ~0.05 ETH on Base Sepolia for deployment + testing.

**Faucets:**

- [Alchemy Base Sepolia Faucet](https://www.alchemy.com/faucets/base-sepolia) (recommended)
- [QuickNode Base Sepolia Faucet](https://faucet.quicknode.com/base/sepolia)
- [Coinbase Base Sepolia Faucet](https://www.coinbase.com/faucets/base-ethereum-sepolia-faucet)

### 2. Set Up Environment

```bash
cd contracts
cp .env.example .env
```

Edit `.env`:

```bash
# Your wallet private key (without 0x prefix is fine)
PRIVATE_KEY=your_private_key_here

# Optional: For contract verification
BASESCAN_API_KEY=your_api_key_from_basescan
```

Get a Basescan API key at: <https://basescan.org/myapikey>

### 3. Install Dependencies

```bash
cd contracts
bun install
```

## Deployment

### Step 1: Compile Contracts

```bash
bun run compile
```

Expected output: `Compiled 24 Solidity files successfully`

### Step 2: Run Tests

```bash
bun run test
```

Expected: 19/20 passing (1 minor edge case)

### Step 3: Deploy to Base Sepolia

```bash
bun run deploy:testnet
```

This will:

1. Deploy MockWETH (testnet WETH with mint)
2. Deploy ClawLendPool (ERC4626 vault)
3. Deploy ClawLendFlashLoan
4. Deploy MockBorrower (for testing)
5. Authorize flash loan on pool
6. Seed pool with 500 WETH
7. Save addresses to `deployments/baseSepolia.json`

Expected output:

```
🦞 ClawLend Testnet Deployment

Deployer: 0x...
Balance: 0.05 ETH

📦 Deploying contracts...

1/4 Deploying MockWETH...
     MockWETH: 0x...
2/4 Deploying ClawLendPool...
     ClawLendPool: 0x...
3/4 Deploying ClawLendFlashLoan...
     ClawLendFlashLoan: 0x...
4/4 Deploying MockBorrower...
     MockBorrower: 0x...

🔧 Configuring contracts...
  - Authorizing FlashLoan on Pool...
  - Minting 1000 WETH to deployer...
  - Depositing 500 WETH to Pool...

✅ DEPLOYMENT COMPLETE
```

### Step 4: Verify Contracts (Optional but Recommended)

```bash
# Get addresses from deployments/baseSepolia.json
npx hardhat verify --network baseSepolia <WETH_ADDRESS> "Wrapped Ether (Test)" "WETH"
npx hardhat verify --network baseSepolia <POOL_ADDRESS> <WETH> "ClawLend WETH" "cWETH" <DEPLOYER> <DEPLOYER>
npx hardhat verify --network baseSepolia <FLASH_LOAN_ADDRESS> <POOL> <DEPLOYER> <DEPLOYER> <WETH>
```

### Step 5: Test Flash Loan

```bash
bun run test:flashloan
```

This executes a real flash loan on testnet and verifies:

- Loan execution
- Fee calculation
- Reputation tracking
- Event emission

### Step 6: Update SDK & Frontend

```bash
node scripts/update-addresses.js baseSepolia
```

Then rebuild the SDK:

```bash
cd ../packages/sdk
bun run build
```

## Testing the Full Flow

### 1. Test via SDK

```typescript
import ClawLend from "clawlend"

const agent = new ClawLend({
    privateKey: process.env.PRIVATE_KEY,
    network: "baseSepolia",
})

// Check pool
const info = await agent.getPoolInfo()
console.log("Pool:", info)

// Execute flash loan
const result = await agent.flashLoan({ amount: "1" })
console.log("Flash loan:", result)

// Check profile
const profile = await agent.getProfile()
console.log("Agent profile:", profile)
```

### 2. Test via Frontend

1. Update `apps/web/lib/contracts.ts` with testnet addresses
2. Run `bun run dev` in `apps/web`
3. Connect wallet to Base Sepolia
4. Test deposit/withdraw on Lend page
5. Test flash loan on Borrow page
6. Check Agent page for profile

### 3. Get Testnet WETH

The MockWETH contract has a public `mint` function:

```javascript
// In browser console or script
const weth = new ethers.Contract(WETH_ADDRESS, ["function mint(address,uint256)"], signer)
await weth.mint(yourAddress, ethers.parseEther("100"))
```

## Deployed Contract Addresses

After deployment, addresses are saved to:

- `contracts/deployments/baseSepolia.json`

Example:

```json
{
    "network": "baseSepolia",
    "chainId": 84532,
    "contracts": {
        "WETH": "0x...",
        "ClawLendPool": "0x...",
        "ClawLendFlashLoan": "0x...",
        "MockBorrower": "0x..."
    }
}
```

## Troubleshooting

### "Insufficient balance"

Get more testnet ETH from faucets listed above.

### "Transaction failed"

Check:

1. Correct network (Base Sepolia, chainId 84532)
2. Enough ETH for gas
3. Contract addresses are correct

### "Contract not verified"

Make sure BASESCAN_API_KEY is set in .env

### Tests failing locally

```bash
# Clean and recompile
bun run clean
bun run compile
bun run test
```

## Next Steps After Testnet

1. **Test thoroughly** - Run multiple flash loans, test edge cases
2. **Integrate with DeFi** - Test with testnet DEXes if available
3. **Monitor gas costs** - Optimize if needed
4. **Security review** - Have someone else review the contracts
5. **Mainnet deployment** - Use `deploy.js` with real addresses

## Useful Links

- [Base Sepolia Explorer](https://sepolia.basescan.org)
- [Base Sepolia Bridge](https://bridge.base.org/deposit) (for mainnet ETH holders)
- [Hardhat Docs](https://hardhat.org/docs)
