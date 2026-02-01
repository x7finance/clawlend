const { ethers } = require("hardhat")
const fs = require("fs")
const path = require("path")

/**
 * Test flash loan execution on testnet
 *
 * Prerequisites:
 * - Deploy contracts first with deploy-testnet.js
 * - Have testnet ETH in your wallet
 *
 * Usage:
 *   npx hardhat run scripts/test-flash-loan.js --network baseSepolia
 */

async function main() {
    console.log("\n🧪 Testing Flash Loan on Testnet\n")

    // Load deployment
    const deploymentFile = path.join(__dirname, "..", "deployments", "baseSepolia.json")

    if (!fs.existsSync(deploymentFile)) {
        console.error("❌ No deployment found. Run deploy-testnet.js first.")
        process.exit(1)
    }

    const deployment = JSON.parse(fs.readFileSync(deploymentFile, "utf8"))
    console.log("Loaded deployment from", deploymentFile)

    const [signer] = await ethers.getSigners()
    console.log("Signer:", signer.address)

    // Get contract instances
    const weth = await ethers.getContractAt("MockERC20", deployment.contracts.WETH)
    const pool = await ethers.getContractAt("ClawLendPool", deployment.contracts.ClawLendPool)
    const flashLoan = await ethers.getContractAt("ClawLendFlashLoan", deployment.contracts.ClawLendFlashLoan)
    const _borrower = await ethers.getContractAt("MockBorrower", deployment.contracts.MockBorrower)

    console.log("\n📊 Pre-Loan Status:")
    console.log("  Pool Total Assets:", ethers.formatEther(await pool.totalAssets()), "WETH")
    console.log("  Pool Available:", ethers.formatEther(await pool.getAvailableLiquidity(deployment.contracts.WETH)), "WETH")
    console.log("  Max Flash Loan:", ethers.formatEther(await flashLoan.maxFlashLoan(deployment.contracts.WETH)), "WETH")
    console.log("  Borrower WETH Balance:", ethers.formatEther(await weth.balanceOf(deployment.contracts.MockBorrower)), "WETH")

    // Check agent profile before
    const profileBefore = await flashLoan.getAgentProfile(signer.address)
    console.log("\n👤 Agent Profile (Before):")
    console.log("  Loan Count:", profileBefore.loanCount.toString())
    console.log("  Total Volume:", ethers.formatEther(profileBefore.totalVolume), "WETH")
    console.log("  Tier:", (await flashLoan.getAgentTier(signer.address)).toString())

    // Execute flash loan
    const loanAmount = ethers.parseEther("10") // 10 WETH
    const expectedFee = (loanAmount * 9n) / 10000n // 0.09%

    console.log("\n⚡ Executing Flash Loan:")
    console.log("  Amount:", ethers.formatEther(loanAmount), "WETH")
    console.log("  Expected Fee:", ethers.formatEther(expectedFee), "WETH")

    try {
        const tx = await flashLoan.flashLoan(
            deployment.contracts.MockBorrower, // receiver
            deployment.contracts.WETH, // token
            loanAmount, // amount
            "0x" // data
        )

        console.log("  TX Hash:", tx.hash)
        console.log("  Waiting for confirmation...")

        const receipt = await tx.wait()
        console.log("  ✅ Confirmed in block", receipt.blockNumber)
        console.log("  Gas Used:", receipt.gasUsed.toString())

        // Parse events
        const flashLoanEvent = receipt.logs
            .map((log) => {
                try {
                    return flashLoan.interface.parseLog(log)
                } catch {
                    return null
                }
            })
            .find((log) => log?.name === "FlashLoan")

        if (flashLoanEvent) {
            console.log("\n📜 FlashLoan Event:")
            console.log("  Initiator:", flashLoanEvent.args.initiator)
            console.log("  Receiver:", flashLoanEvent.args.receiver)
            console.log("  Amount:", ethers.formatEther(flashLoanEvent.args.amount), "WETH")
            console.log("  Fee:", ethers.formatEther(flashLoanEvent.args.fee), "WETH")
        }
    } catch (error) {
        console.error("  ❌ Flash loan failed:", error.message)
        if (error.data) {
            console.error("  Error data:", error.data)
        }
        process.exit(1)
    }

    // Check post-loan status
    console.log("\n📊 Post-Loan Status:")
    console.log("  Pool Total Assets:", ethers.formatEther(await pool.totalAssets()), "WETH")
    console.log("  Pool Total Fees:", ethers.formatEther(await pool.totalFeesDeposited()), "WETH")
    console.log("  Pool Total Loans:", (await pool.totalFlashLoans()).toString())

    // Check agent profile after
    const profileAfter = await flashLoan.getAgentProfile(signer.address)
    console.log("\n👤 Agent Profile (After):")
    console.log("  Loan Count:", profileAfter.loanCount.toString())
    console.log("  Total Volume:", ethers.formatEther(profileAfter.totalVolume), "WETH")
    console.log("  Tier:", (await flashLoan.getAgentTier(signer.address)).toString())

    console.log("\n✅ Flash loan test completed successfully!")
    console.log("\nView on Basescan:")
    console.log(`  https://sepolia.basescan.org/address/${deployment.contracts.ClawLendFlashLoan}`)
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error)
        process.exit(1)
    })
