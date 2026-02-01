const { ethers } = require("hardhat")

async function main() {
    console.log("Deploying ClawLend Flash Loan Contract...\n")

    // Base Mainnet addresses
    const LENDING_POOL = "0x4eE199B7DFED6B96402623BdEcf2B1ae2f3750Dd"
    const WETH = "0x4200000000000000000000000000000000000006"

    // Set these before deployment
    const TREASURY = process.env.TREASURY_ADDRESS || "0x..." // ClawLend treasury
    const X7_ECOSYSTEM = process.env.X7_ECOSYSTEM_ADDRESS || "0x..." // X7 ecosystem splitter

    if (TREASURY === "0x..." || X7_ECOSYSTEM === "0x...") {
        console.error("Please set TREASURY_ADDRESS and X7_ECOSYSTEM_ADDRESS environment variables")
        process.exit(1)
    }

    console.log("Configuration:")
    console.log("  Lending Pool:", LENDING_POOL)
    console.log("  Treasury:", TREASURY)
    console.log("  X7 Ecosystem:", X7_ECOSYSTEM)
    console.log("  WETH:", WETH)
    console.log()

    const ClawLendFlashLoan = await ethers.getContractFactory("ClawLendFlashLoan")

    console.log("Deploying contract...")
    const flashLoan = await ClawLendFlashLoan.deploy(LENDING_POOL, TREASURY, X7_ECOSYSTEM, WETH)

    await flashLoan.waitForDeployment()

    const address = await flashLoan.getAddress()
    console.log("\n✅ ClawLendFlashLoan deployed to:", address)
    console.log("\nVerify on Basescan:")
    console.log(`npx hardhat verify --network base ${address} ${LENDING_POOL} ${TREASURY} ${X7_ECOSYSTEM} ${WETH}`)

    // Save deployment info
    const deploymentInfo = {
        contract: "ClawLendFlashLoan",
        address: address,
        network: "base",
        lendingPool: LENDING_POOL,
        treasury: TREASURY,
        x7Ecosystem: X7_ECOSYSTEM,
        weth: WETH,
        timestamp: new Date().toISOString(),
    }

    console.log("\nDeployment Info:")
    console.log(JSON.stringify(deploymentInfo, null, 2))
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error)
        process.exit(1)
    })
