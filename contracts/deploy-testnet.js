const { ethers } = require("hardhat")
const fs = require("fs")
const path = require("path")

/**
 * Deploy ClawLend to Base Sepolia Testnet
 *
 * This script deploys:
 * 1. MockWETH (testnet WETH with mint function)
 * 2. ClawLendPool (ERC4626 vault)
 * 3. ClawLendFlashLoan (flash loan contract)
 * 4. MockBorrower (example receiver for testing)
 *
 * Then wires them together and seeds with initial liquidity.
 *
 * Prerequisites:
 * - PRIVATE_KEY in .env (with Sepolia ETH)
 * - BASE_SEPOLIA_RPC in .env (optional, defaults to public RPC)
 *
 * Usage:
 *   npx hardhat run deploy-testnet.js --network baseSepolia
 */

async function main() {
    console.log("\n🦞 ClawLend Testnet Deployment\n")
    console.log("=".repeat(50))

    const [deployer] = await ethers.getSigners()
    const balance = await ethers.provider.getBalance(deployer.address)

    console.log("Deployer:", deployer.address)
    console.log("Balance:", ethers.formatEther(balance), "ETH")

    if (balance < ethers.parseEther("0.01")) {
        console.error("\n❌ Insufficient balance. Need at least 0.01 ETH for deployment.")
        console.log("\nGet testnet ETH from:")
        console.log("  - https://www.alchemy.com/faucets/base-sepolia")
        console.log("  - https://faucet.quicknode.com/base/sepolia")
        process.exit(1)
    }

    console.log("\n📦 Deploying contracts...\n")

    // 1. Deploy MockWETH (testnet WETH with mint capability)
    console.log("1/4 Deploying MockWETH...")
    const MockERC20 = await ethers.getContractFactory("MockERC20")
    const weth = await MockERC20.deploy("Wrapped Ether (Test)", "WETH")
    await weth.waitForDeployment()
    const wethAddress = await weth.getAddress()
    console.log("     MockWETH:", wethAddress)

    // 2. Deploy ClawLendPool
    console.log("2/4 Deploying ClawLendPool...")
    const ClawLendPool = await ethers.getContractFactory("ClawLendPool")
    const pool = await ClawLendPool.deploy(
        wethAddress, // asset (WETH)
        "ClawLend WETH", // name
        "cWETH", // symbol
        deployer.address, // treasury (deployer for testnet)
        deployer.address // x7Ecosystem (deployer for testnet)
    )
    await pool.waitForDeployment()
    const poolAddress = await pool.getAddress()
    console.log("     ClawLendPool:", poolAddress)

    // 3. Deploy ClawLendFlashLoan
    console.log("3/4 Deploying ClawLendFlashLoan...")
    const ClawLendFlashLoan = await ethers.getContractFactory("ClawLendFlashLoan")
    const flashLoan = await ClawLendFlashLoan.deploy(
        poolAddress, // lending pool
        deployer.address, // treasury
        deployer.address, // x7Ecosystem
        wethAddress // WETH
    )
    await flashLoan.waitForDeployment()
    const flashLoanAddress = await flashLoan.getAddress()
    console.log("     ClawLendFlashLoan:", flashLoanAddress)

    // 4. Deploy MockBorrower (for testing)
    console.log("4/4 Deploying MockBorrower...")
    const MockBorrower = await ethers.getContractFactory("MockBorrower")
    const borrower = await MockBorrower.deploy(flashLoanAddress, wethAddress)
    await borrower.waitForDeployment()
    const borrowerAddress = await borrower.getAddress()
    console.log("     MockBorrower:", borrowerAddress)

    console.log("\n🔧 Configuring contracts...\n")

    // Authorize flash loan contract on pool
    console.log("  - Authorizing FlashLoan on Pool...")
    const authTx = await pool.authorizeFlashLoan(flashLoanAddress, true)
    await authTx.wait()
    console.log("    ✓ Done")

    // Mint testnet WETH to deployer
    const seedAmount = ethers.parseEther("1000") // 1000 WETH
    console.log("  - Minting 1000 WETH to deployer...")
    const mintTx = await weth.mint(deployer.address, seedAmount)
    await mintTx.wait()
    console.log("    ✓ Done")

    // Approve pool to spend WETH
    console.log("  - Approving Pool to spend WETH...")
    const approveTx = await weth.approve(poolAddress, seedAmount)
    await approveTx.wait()
    console.log("    ✓ Done")

    // Seed pool with initial liquidity
    console.log("  - Depositing 500 WETH to Pool...")
    const depositAmount = ethers.parseEther("500")
    const depositTx = await pool.deposit(depositAmount, deployer.address)
    await depositTx.wait()
    console.log("    ✓ Done")

    // Mint WETH to borrower for fee repayment testing
    console.log("  - Minting 10 WETH to MockBorrower for fees...")
    const borrowerMintTx = await weth.mint(borrowerAddress, ethers.parseEther("10"))
    await borrowerMintTx.wait()
    console.log("    ✓ Done")

    console.log("\n" + "=".repeat(50))
    console.log("✅ DEPLOYMENT COMPLETE\n")

    const deployment = {
        network: "baseSepolia",
        chainId: 84532,
        deployer: deployer.address,
        contracts: {
            WETH: wethAddress,
            ClawLendPool: poolAddress,
            ClawLendFlashLoan: flashLoanAddress,
            MockBorrower: borrowerAddress,
        },
        timestamp: new Date().toISOString(),
        blockNumber: await ethers.provider.getBlockNumber(),
    }

    console.log("Deployed Contracts:")
    console.log("  WETH:            ", wethAddress)
    console.log("  ClawLendPool:    ", poolAddress)
    console.log("  ClawLendFlashLoan:", flashLoanAddress)
    console.log("  MockBorrower:    ", borrowerAddress)
    console.log("\nPool Status:")
    console.log("  Total Assets:    500 WETH")
    console.log("  Available:       500 WETH")
    console.log("  Max Flash Loan:  165 WETH (33%)")

    // Save deployment info
    const deploymentsDir = path.join(__dirname, "deployments")
    if (!fs.existsSync(deploymentsDir)) {
        fs.mkdirSync(deploymentsDir)
    }

    const deploymentFile = path.join(deploymentsDir, "baseSepolia.json")
    fs.writeFileSync(deploymentFile, JSON.stringify(deployment, null, 2))
    console.log("\n📁 Deployment saved to:", deploymentFile)

    console.log("\n📝 Next Steps:")
    console.log("  1. Verify contracts on Basescan:")
    console.log(`     npx hardhat verify --network baseSepolia ${wethAddress} "Wrapped Ether (Test)" "WETH"`)
    console.log(`     npx hardhat verify --network baseSepolia ${poolAddress} ${wethAddress} "ClawLend WETH" "cWETH" ${deployer.address} ${deployer.address}`)
    console.log(`     npx hardhat verify --network baseSepolia ${flashLoanAddress} ${poolAddress} ${deployer.address} ${deployer.address} ${wethAddress}`)
    console.log("\n  2. Update SDK addresses in packages/sdk/src/index.ts")
    console.log("\n  3. Update frontend addresses in apps/web/lib/contracts.ts")
    console.log("\n  4. Test flash loan:")
    console.log(`     npx hardhat run scripts/test-flash-loan.js --network baseSepolia`)

    return deployment
}

main()
    .then(() => {
        console.log("\n🦞 Deployment successful!")
        process.exit(0)
    })
    .catch((error) => {
        console.error("\n❌ Deployment failed:", error)
        process.exit(1)
    })
