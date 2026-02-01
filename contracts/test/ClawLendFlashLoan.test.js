const { expect } = require("chai")
const { ethers } = require("hardhat")

describe("ClawLendFlashLoan", function () {
    let flashLoan
    let lendingPool
    let weth
    let _owner
    let borrower
    let treasury
    let x7Ecosystem
    let other

    let wethAddress, poolAddress, flashLoanAddress

    beforeEach(async function () {
        ;[_owner, borrower, treasury, x7Ecosystem, other] = await ethers.getSigners()

        // Deploy mock WETH
        const MockERC20 = await ethers.getContractFactory("MockERC20")
        weth = await MockERC20.deploy("Wrapped ETH", "WETH")
        await weth.waitForDeployment()
        wethAddress = await weth.getAddress()

        // Deploy mock lending pool
        const MockLendingPool = await ethers.getContractFactory("MockLendingPool")
        lendingPool = await MockLendingPool.deploy(wethAddress)
        await lendingPool.waitForDeployment()
        poolAddress = await lendingPool.getAddress()

        // Fund lending pool with 1000 WETH
        await weth.mint(poolAddress, ethers.parseEther("1000"))

        // Deploy flash loan contract
        const ClawLendFlashLoan = await ethers.getContractFactory("ClawLendFlashLoan")
        flashLoan = await ClawLendFlashLoan.deploy(poolAddress, treasury.address, x7Ecosystem.address, wethAddress)
        await flashLoan.waitForDeployment()
        flashLoanAddress = await flashLoan.getAddress()

        // Setup lending pool to work with flash loan
        await lendingPool.setFlashLoanContract(flashLoanAddress)
    })

    describe("Deployment", function () {
        it("Should set the correct lending pool", async function () {
            expect(await flashLoan.LENDING_POOL()).to.equal(poolAddress)
        })

        it("Should set the correct treasury", async function () {
            expect(await flashLoan.TREASURY()).to.equal(treasury.address)
        })

        it("Should set the correct WETH", async function () {
            expect(await flashLoan.WETH()).to.equal(wethAddress)
        })

        it("Should have correct fee", async function () {
            // Flash loans are FREE - fee is 0
            expect(await flashLoan.fee()).to.equal(0)
        })
    })

    describe("Flash Loan", function () {
        it("Should execute flash loan successfully", async function () {
            // Tier 0 max loan is 10 ETH, so use an amount within that limit
            const amount = ethers.parseEther("5")

            // Deploy mock borrower that will repay
            const MockBorrower = await ethers.getContractFactory("MockBorrower")
            const mockBorrower = await MockBorrower.deploy(flashLoanAddress, wethAddress)
            await mockBorrower.waitForDeployment()
            const mockBorrowerAddress = await mockBorrower.getAddress()

            // Flash loans are FREE - no fee needed

            // Execute flash loan
            await expect(flashLoan.connect(borrower).flashLoan(mockBorrowerAddress, wethAddress, amount, "0x")).to.emit(flashLoan, "FlashLoan")

            // Verify reputation was updated
            const profile = await flashLoan.agents(borrower.address)
            expect(profile.loanCount).to.equal(1)
            expect(profile.totalVolume).to.equal(amount)
        })

        it("Should fail if receiver is not a contract", async function () {
            await expect(flashLoan.flashLoan(borrower.address, wethAddress, ethers.parseEther("1"), "0x")).to.be.revertedWithCustomError(flashLoan, "ReceiverNotContract")
        })

        it("Should fail if amount exceeds max loan", async function () {
            const MockBorrower = await ethers.getContractFactory("MockBorrower")
            const mockBorrower = await MockBorrower.deploy(flashLoanAddress, wethAddress)
            const mockBorrowerAddress = await mockBorrower.getAddress()

            const maxLoan = await flashLoan.maxFlashLoan(wethAddress)
            const tooMuch = maxLoan + 1n

            await expect(flashLoan.flashLoan(mockBorrowerAddress, wethAddress, tooMuch, "0x")).to.be.revertedWithCustomError(flashLoan, "ExceedsMaxLoan")
        })

        it("Should fail if unsupported token", async function () {
            const MockBorrower = await ethers.getContractFactory("MockBorrower")
            const mockBorrower = await MockBorrower.deploy(flashLoanAddress, wethAddress)
            const mockBorrowerAddress = await mockBorrower.getAddress()

            await expect(flashLoan.flashLoan(mockBorrowerAddress, other.address, 100, "0x")).to.be.revertedWithCustomError(flashLoan, "UnsupportedToken")
        })

        it("Should fail if amount is zero", async function () {
            const MockBorrower = await ethers.getContractFactory("MockBorrower")
            const mockBorrower = await MockBorrower.deploy(flashLoanAddress, wethAddress)
            const mockBorrowerAddress = await mockBorrower.getAddress()

            await expect(flashLoan.flashLoan(mockBorrowerAddress, wethAddress, 0, "0x")).to.be.revertedWithCustomError(flashLoan, "InvalidAmount")
        })

        it("Should fail if callback returns wrong value", async function () {
            const BadBorrower = await ethers.getContractFactory("BadBorrower")
            const badBorrower = await BadBorrower.deploy(flashLoanAddress, wethAddress)
            await badBorrower.waitForDeployment()
            const badBorrowerAddress = await badBorrower.getAddress()

            await expect(flashLoan.flashLoan(badBorrowerAddress, wethAddress, ethers.parseEther("1"), "0x")).to.be.revertedWithCustomError(flashLoan, "InvalidCallbackReturn")
        })

        it("Should fail if repayment fails", async function () {
            const NonRepayingBorrower = await ethers.getContractFactory("NonRepayingBorrower")
            const nonRepaying = await NonRepayingBorrower.deploy(flashLoanAddress, wethAddress)
            await nonRepaying.waitForDeployment()
            const nonRepayingAddress = await nonRepaying.getAddress()

            // Modern ERC20 (OZ v5) reverts on insufficient allowance rather than returning false
            // So we get ERC20InsufficientAllowance instead of RepaymentFailed
            await expect(flashLoan.flashLoan(nonRepayingAddress, wethAddress, ethers.parseEther("1"), "0x")).to.be.reverted
        })
    })

    describe("Fee Calculation", function () {
        it("Should charge 0% for all agents (free flash loans)", async function () {
            const amount = ethers.parseEther("10000")
            const fee = await flashLoan.flashFee(wethAddress, amount)
            // Flash loans are FREE
            expect(fee).to.equal(0)
        })
    })

    describe("Reputation", function () {
        it("Should track loan count", async function () {
            const MockBorrower = await ethers.getContractFactory("MockBorrower")
            const mockBorrower = await MockBorrower.deploy(flashLoanAddress, wethAddress)
            await mockBorrower.waitForDeployment()
            const mockBorrowerAddress = await mockBorrower.getAddress()

            await weth.mint(mockBorrowerAddress, ethers.parseEther("100"))

            await flashLoan.connect(borrower).flashLoan(mockBorrowerAddress, wethAddress, ethers.parseEther("10"), "0x")

            const profile = await flashLoan.getAgentProfile(borrower.address)
            expect(profile.loanCount).to.equal(1)
        })

        it("Should track total volume", async function () {
            const MockBorrower = await ethers.getContractFactory("MockBorrower")
            const mockBorrower = await MockBorrower.deploy(flashLoanAddress, wethAddress)
            await mockBorrower.waitForDeployment()
            const mockBorrowerAddress = await mockBorrower.getAddress()

            await weth.mint(mockBorrowerAddress, ethers.parseEther("100"))

            await flashLoan.connect(borrower).flashLoan(mockBorrowerAddress, wethAddress, ethers.parseEther("10"), "0x")

            const profile = await flashLoan.getAgentProfile(borrower.address)
            expect(profile.totalVolume).to.equal(ethers.parseEther("10"))
        })

        it("Should return correct tier", async function () {
            // New agent starts at tier 0
            expect(await flashLoan.getAgentTier(borrower.address)).to.equal(0)

            // After 1 loan - still tier 0 (need 10+ loans for tier 1)
            const MockBorrower = await ethers.getContractFactory("MockBorrower")
            const mockBorrower = await MockBorrower.deploy(flashLoanAddress, wethAddress)
            await mockBorrower.waitForDeployment()
            const mockBorrowerAddress = await mockBorrower.getAddress()

            await weth.mint(mockBorrowerAddress, ethers.parseEther("1000"))

            await flashLoan.connect(borrower).flashLoan(mockBorrowerAddress, wethAddress, ethers.parseEther("1"), "0x")
            // Still tier 0 after 1 loan (tier 1 requires 10+ loans)
            expect(await flashLoan.getAgentTier(borrower.address)).to.equal(0)
        })
    })

    describe("Pause", function () {
        it("Should allow owner to pause", async function () {
            await flashLoan.pause()
            expect(await flashLoan.paused()).to.be.true
        })

        it("Should prevent flash loans when paused", async function () {
            await flashLoan.pause()

            await expect(flashLoan.flashLoan(borrower.address, wethAddress, 100, "0x")).to.be.revertedWithCustomError(flashLoan, "Paused")
        })

        it("Should allow owner to unpause", async function () {
            await flashLoan.pause()
            await flashLoan.unpause()
            expect(await flashLoan.paused()).to.be.false
        })

        it("Should not allow non-owner to pause", async function () {
            await expect(flashLoan.connect(other).pause()).to.be.reverted
        })
    })

    describe("Max Flash Loan", function () {
        it("Should return tier-based max loan", async function () {
            // For tier 0 (new agent), max is 10 ETH
            const maxLoan = await flashLoan.maxFlashLoan(wethAddress)
            const tier0Max = ethers.parseEther("10")
            expect(maxLoan).to.equal(tier0Max)
        })

        it("Should return 0 for unsupported token", async function () {
            expect(await flashLoan.maxFlashLoan(other.address)).to.equal(0)
        })
    })
})
