// Deployment script for ClawLend contracts
// Run: npx hardhat run deploy.js --network base

const { ethers } = require("ethers")
const fs = require("fs")
const path = require("path")

// Contract artifacts (compiled locally)
const CLAWLEND_POOL_ARTIFACT = require("./artifacts/contracts/ClawLendPool.sol/ClawLendPool.json")
const CLAWLEND_FLASH_LOAN_ARTIFACT = require("./artifacts/contracts/ClawLendFlashLoan.sol/ClawLendFlashLoan.json")

// Base Mainnet addresses
const ADDRESSES = {
    base: {
        WETH: "0x4200000000000000000000000000000000000006",
        CHAIN_ID: 8453,
    },
    baseSepolia: {
        WETH: "0x4200000000000000000000000000000000000006",
        CHAIN_ID: 84532,
    },
}

// Configuration - UPDATE THESE BEFORE DEPLOYMENT
const CONFIG = {
    // Network to deploy on
    network: process.env.NETWORK || "baseSepolia", // or "base"

    // Treasury address (receives 20% of fees)
    treasury: process.env.TREASURY_ADDRESS || "0x...",

    // X7 Ecosystem recipient (receives 10% of fees)
    x7Ecosystem: process.env.X7_ECOSYSTEM_ADDRESS || "0x...",

    // Deployer private key
    privateKey: process.env.PRIVATE_KEY,

    // RPC URL
    rpcUrl: process.env.RPC_URL || "https://sepolia.base.org",
}

async function main() {
    console.log("🦞 ClawLend Deployment")
    console.log("======================\n")

    // Validate configuration
    if (!CONFIG.privateKey) {
        throw new Error("PRIVATE_KEY environment variable required")
    }

    if (CONFIG.treasury === "0x...") {
        throw new Error("TREASURY_ADDRESS must be set")
    }

    if (CONFIG.x7Ecosystem === "0x...") {
        throw new Error("X7_ECOSYSTEM_ADDRESS must be set")
    }

    // Setup provider and wallet
    const provider = new ethers.JsonRpcProvider(CONFIG.rpcUrl)
    const wallet = new ethers.Wallet(CONFIG.privateKey, provider)

    console.log("Network:", CONFIG.network)
    console.log("Deployer:", wallet.address)
    console.log("Treasury:", CONFIG.treasury)
    console.log("X7 Ecosystem:", CONFIG.x7Ecosystem)
    console.log("")

    const networkConfig = ADDRESSES[CONFIG.network]
    const wethAddress = networkConfig.WETH

    // Deploy ClawLendPool first
    console.log("📦 Deploying ClawLendPool...")

    const poolFactory = new ethers.ContractFactory(CLAWLEND_POOL_ARTIFACT.abi, CLAWLEND_POOL_ARTIFACT.bytecode, wallet)

    const pool = await poolFactory.deploy(
        wethAddress, // asset
        "ClawLend WETH", // name
        "cWETH", // symbol
        CONFIG.treasury, // treasury
        CONFIG.x7Ecosystem // X7 ecosystem recipient
    )

    await pool.waitForDeployment()
    const poolAddress = await pool.getAddress()

    console.log("✅ ClawLendPool deployed:", poolAddress)
    console.log("   - Asset:", wethAddress)
    console.log("   - Treasury:", CONFIG.treasury)
    console.log("   - X7 Ecosystem:", CONFIG.x7Ecosystem)
    console.log("")

    // Deploy ClawLendFlashLoan second
    console.log("📦 Deploying ClawLendFlashLoan...")

    const flashLoanFactory = new ethers.ContractFactory(CLAWLEND_FLASH_LOAN_ARTIFACT.abi, CLAWLEND_FLASH_LOAN_ARTIFACT.bytecode, wallet)

    const flashLoan = await flashLoanFactory.deploy(
        poolAddress, // lending pool
        CONFIG.treasury, // treasury
        CONFIG.x7Ecosystem, // X7 ecosystem
        wethAddress // WETH
    )

    await flashLoan.waitForDeployment()
    const flashLoanAddress = await flashLoan.getAddress()

    console.log("✅ ClawLendFlashLoan deployed:", flashLoanAddress)
    console.log("   - Pool:", poolAddress)
    console.log("   - Treasury:", CONFIG.treasury)
    console.log("   - X7 Ecosystem:", CONFIG.x7Ecosystem)
    console.log("   - WETH:", wethAddress)
    console.log("")

    // Authorize flash loan contract in pool
    console.log("🔗 Authorizing flash loan contract in pool...")

    const authorizeTx = await pool.authorizeFlashLoan(flashLoanAddress, true)
    await authorizeTx.wait()

    console.log("✅ Flash loan contract authorized")
    console.log("")

    // Verify deployment
    console.log("🔍 Verifying deployment...")

    const isAuthorized = await pool.isAuthorizedFlashLoan(flashLoanAddress)
    const poolWeth = await pool.asset()
    const flashLoanPool = await flashLoan.LENDING_POOL()

    console.log("   - Pool authorized:", isAuthorized)
    console.log("   - Pool asset matches WETH:", poolWeth === wethAddress)
    console.log("   - Flash loan pool matches:", flashLoanPool === poolAddress)
    console.log("")

    // Save deployment addresses
    const deploymentInfo = {
        network: CONFIG.network,
        chainId: networkConfig.CHAIN_ID,
        timestamp: new Date().toISOString(),
        deployer: wallet.address,
        contracts: {
            ClawLendPool: {
                address: poolAddress,
                args: [wethAddress, "ClawLend WETH", "cWETH", CONFIG.treasury, CONFIG.x7Ecosystem],
            },
            ClawLendFlashLoan: {
                address: flashLoanAddress,
                args: [poolAddress, CONFIG.treasury, CONFIG.x7Ecosystem, wethAddress],
            },
        },
        config: {
            weth: wethAddress,
            treasury: CONFIG.treasury,
            x7Ecosystem: CONFIG.x7Ecosystem,
        },
    }

    const deploymentPath = path.join(__dirname, `deployment-${CONFIG.network}-${Date.now()}.json`)
    fs.writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2))

    console.log("📝 Deployment info saved to:", deploymentPath)
    console.log("")

    // Print summary
    console.log("🎉 Deployment Complete!")
    console.log("=======================")
    console.log("")
    console.log("Contract Addresses:")
    console.log("  ClawLendPool:      ", poolAddress)
    console.log("  ClawLendFlashLoan: ", flashLoanAddress)
    console.log("")
    console.log("Next Steps:")
    console.log("  1. Verify contracts on Basescan")
    console.log("  2. Deposit initial liquidity to pool (optional)")
    console.log("  3. Update SDK with new addresses")
    console.log("  4. Test a flash loan transaction")
    console.log("")

    // Return addresses for programmatic use
    return {
        pool: poolAddress,
        flashLoan: flashLoanAddress,
    }
}

// Run if called directly
if (require.main === module) {
    main()
        .then(() => process.exit(0))
        .catch((error) => {
            console.error("❌ Deployment failed:", error)
            process.exit(1)
        })
}

module.exports = { main }
