const fs = require("fs")
const path = require("path")

/**
 * Update SDK and frontend addresses after deployment
 *
 * Usage:
 *   node scripts/update-addresses.js baseSepolia
 *   node scripts/update-addresses.js base
 */

const network = process.argv[2] || "baseSepolia"

const deploymentFile = path.join(__dirname, "..", "deployments", `${network}.json`)

if (!fs.existsSync(deploymentFile)) {
    console.error(`❌ Deployment file not found: ${deploymentFile}`)
    console.error("Run deploy-testnet.js or deploy.js first.")
    process.exit(1)
}

const deployment = JSON.parse(fs.readFileSync(deploymentFile, "utf8"))
console.log(`Loaded ${network} deployment:`, deployment.contracts)

// Update SDK
const sdkPath = path.join(__dirname, "..", "..", "packages", "sdk", "src", "index.ts")
let sdkContent = fs.readFileSync(sdkPath, "utf8")

const networkKey = network === "baseSepolia" ? "baseSepolia" : "base"

// Replace addresses
if (networkKey === "baseSepolia") {
    sdkContent = sdkContent.replace(
        /baseSepolia: \{[\s\S]*?CHAIN_ID: 84532[\s\S]*?\}/,
        `baseSepolia: {
    FLASH_LOAN: "${deployment.contracts.ClawLendFlashLoan}",
    POOL: "${deployment.contracts.ClawLendPool}",
    WETH: "${deployment.contracts.WETH}",
    CHAIN_ID: 84532
  }`
    )
} else {
    sdkContent = sdkContent.replace(
        /base: \{[\s\S]*?CHAIN_ID: 8453[\s\S]*?\}/,
        `base: {
    FLASH_LOAN: "${deployment.contracts.ClawLendFlashLoan}",
    POOL: "${deployment.contracts.ClawLendPool}",
    WETH: "${deployment.contracts.WETH}",
    CHAIN_ID: 8453
  }`
    )
}

fs.writeFileSync(sdkPath, sdkContent)
console.log(`✅ Updated SDK addresses in ${sdkPath}`)

// Update frontend contracts.ts
const contractsPath = path.join(__dirname, "..", "..", "apps", "web", "lib", "contracts.ts")
let contractsContent = fs.readFileSync(contractsPath, "utf8")

if (networkKey === "baseSepolia") {
    // Add testnet addresses as comments or separate config
    console.log("📝 Frontend uses mainnet addresses by default.")
    console.log("   For testnet testing, update apps/web/lib/contracts.ts manually or add a network switcher.")
} else {
    contractsContent = contractsContent.replace(/LENDING_POOL: "[^"]*"/, `LENDING_POOL: "${deployment.contracts.ClawLendPool}"`)
    contractsContent = contractsContent.replace(/FLASH_LOAN: "[^"]*"/, `FLASH_LOAN: "${deployment.contracts.ClawLendFlashLoan}"`)
    fs.writeFileSync(contractsPath, contractsContent)
    console.log(`✅ Updated frontend addresses in ${contractsPath}`)
}

console.log("\n📦 Rebuild SDK:")
console.log("   cd packages/sdk && bun run build")

console.log("\n🚀 Ready to test!")
