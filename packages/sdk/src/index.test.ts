import { describe, it, expect, beforeEach } from "bun:test"
import ClawLend, { CONTRACTS, FLASH_LOAN_ABI, POOL_ABI, ERC20_ABI, formatEther, parseEther, type ClawLendConfig, type FlashLoanParams, type DepositParams } from "./index"

// Note: Bun's test runner doesn't support module mocking like vitest.
// These tests focus on exports, types, and utility functions.
// Integration tests with real contracts would require a separate setup.

describe("ClawLend SDK", () => {
    describe("exports", () => {
        it("exports CONTRACTS with correct structure", () => {
            expect(CONTRACTS).toHaveProperty("base")
            expect(CONTRACTS).toHaveProperty("baseSepolia")
            expect(CONTRACTS.base).toHaveProperty("WETH")
            expect(CONTRACTS.base).toHaveProperty("CHAIN_ID")
            expect(CONTRACTS.base.CHAIN_ID).toBe(8453)
        })

        it("exports ABIs as arrays", () => {
            expect(Array.isArray(FLASH_LOAN_ABI)).toBe(true)
            expect(Array.isArray(POOL_ABI)).toBe(true)
            expect(Array.isArray(ERC20_ABI)).toBe(true)
            expect(FLASH_LOAN_ABI.length).toBeGreaterThan(0)
        })

        it("FLASH_LOAN_ABI contains expected functions", () => {
            // ABIs are human-readable strings
            const abiString = FLASH_LOAN_ABI.join(" ")
            expect(abiString).toContain("flashLoan")
            expect(abiString).toContain("maxFlashLoan")
            expect(abiString).toContain("flashFee")
            expect(abiString).toContain("getAgentProfile")
            expect(abiString).toContain("getAgentTier")
        })

        it("POOL_ABI contains expected ERC4626 functions", () => {
            // ABIs are human-readable strings
            const abiString = POOL_ABI.join(" ")
            expect(abiString).toContain("deposit")
            expect(abiString).toContain("withdraw")
            expect(abiString).toContain("redeem")
            expect(abiString).toContain("totalAssets")
            expect(abiString).toContain("getAvailableLiquidity")
        })

        it("ERC20_ABI contains standard functions", () => {
            // ABIs are human-readable strings
            const abiString = ERC20_ABI.join(" ")
            expect(abiString).toContain("approve")
            expect(abiString).toContain("balanceOf")
            expect(abiString).toContain("allowance")
        })

        it("re-exports ethers utilities", () => {
            expect(formatEther).toBeDefined()
            expect(parseEther).toBeDefined()
            expect(typeof formatEther).toBe("function")
            expect(typeof parseEther).toBe("function")
        })
    })

    describe("constructor", () => {
        it("initializes with private key", () => {
            const sdk = new ClawLend({
                privateKey: "0x" + "a".repeat(64),
                network: "base",
            })
            expect(sdk).toBeInstanceOf(ClawLend)
        })

        it("initializes with custom RPC", () => {
            const sdk = new ClawLend({
                privateKey: "0x" + "a".repeat(64),
                rpcUrl: "https://custom-rpc.example.com",
            })
            expect(sdk).toBeInstanceOf(ClawLend)
        })

        it("defaults to base network", () => {
            const sdk = new ClawLend({
                privateKey: "0x" + "a".repeat(64),
            })
            expect(sdk).toBeInstanceOf(ClawLend)
        })

        it("supports baseSepolia network", () => {
            const sdk = new ClawLend({
                privateKey: "0x" + "a".repeat(64),
                network: "baseSepolia",
            })
            expect(sdk).toBeInstanceOf(ClawLend)
        })
    })

    describe("contract addresses", () => {
        it("base network has valid WETH address", () => {
            expect(CONTRACTS.base.WETH).toMatch(/^0x[a-fA-F0-9]{40}$/)
        })

        it("baseSepolia network has valid WETH address", () => {
            expect(CONTRACTS.baseSepolia.WETH).toMatch(/^0x[a-fA-F0-9]{40}$/)
        })

        it("POOL and FLASH_LOAN addresses are TBD (pre-deployment)", () => {
            // These will be updated after deployment to testnet/mainnet
            expect(CONTRACTS.base.POOL).toBe("TBD")
            expect(CONTRACTS.base.FLASH_LOAN).toBe("TBD")
            expect(CONTRACTS.baseSepolia.POOL).toBe("TBD")
            expect(CONTRACTS.baseSepolia.FLASH_LOAN).toBe("TBD")
        })

        it("base network has correct chain ID", () => {
            expect(CONTRACTS.base.CHAIN_ID).toBe(8453)
        })

        it("baseSepolia network has correct chain ID", () => {
            expect(CONTRACTS.baseSepolia.CHAIN_ID).toBe(84532)
        })
    })

    describe("SDK instance methods exist", () => {
        let sdk: ClawLend

        beforeEach(() => {
            sdk = new ClawLend({
                privateKey: "0x" + "a".repeat(64),
                network: "base",
            })
        })

        it("has flash loan methods", () => {
            expect(typeof sdk.flashLoan).toBe("function")
            expect(typeof sdk.maxFlashLoan).toBe("function")
            expect(typeof sdk.calculateFee).toBe("function")
            expect(typeof sdk.checkProfitability).toBe("function")
        })

        it("has lending methods", () => {
            expect(typeof sdk.deposit).toBe("function")
            expect(typeof sdk.withdraw).toBe("function")
            expect(typeof sdk.redeem).toBe("function")
            expect(typeof sdk.getPoolStats).toBe("function")
            expect(typeof sdk.getLenderPosition).toBe("function")
            expect(typeof sdk.previewDeposit).toBe("function")
            expect(typeof sdk.previewWithdraw).toBe("function")
        })

        it("has profile methods", () => {
            expect(typeof sdk.getProfile).toBe("function")
            expect(typeof sdk.getAddress).toBe("function")
        })

        it("has pool info methods", () => {
            expect(typeof sdk.getPoolInfo).toBe("function")
            expect(typeof sdk.getAvailableLiquidity).toBe("function")
        })

        it("has event subscription methods", () => {
            expect(typeof sdk.onFlashLoan).toBe("function")
        })
    })
})

describe("utility functions", () => {
    it("formatEther converts wei to ether string", () => {
        expect(formatEther(1000000000000000000n)).toBe("1.0")
        expect(formatEther(500000000000000000n)).toBe("0.5")
        expect(formatEther(1234567890000000000n)).toBe("1.23456789")
    })

    it("parseEther converts ether string to wei", () => {
        expect(parseEther("1.0")).toBe(1000000000000000000n)
        expect(parseEther("0.5")).toBe(500000000000000000n)
        expect(parseEther("100")).toBe(100000000000000000000n)
    })

    it("formatEther handles zero", () => {
        expect(formatEther(0n)).toBe("0.0")
    })

    it("formatEther handles small values", () => {
        expect(formatEther(1n)).toBe("0.000000000000000001")
    })

    it("parseEther handles integers", () => {
        expect(parseEther("1")).toBe(1000000000000000000n)
        expect(parseEther("10")).toBe(10000000000000000000n)
    })
})

describe("type exports", () => {
    it("ClawLendConfig type is usable", () => {
        const config: ClawLendConfig = {
            privateKey: "0x" + "a".repeat(64),
            network: "base",
        }
        expect(config.privateKey).toBeDefined()
    })

    it("FlashLoanParams type is usable", () => {
        const params: FlashLoanParams = {
            amount: "100",
            receiver: "0x" + "b".repeat(40),
            data: "0x",
        }
        expect(params.amount).toBe("100")
    })

    it("DepositParams type is usable", () => {
        const params: DepositParams = {
            amount: "100",
        }
        expect(params.amount).toBe("100")
    })
})
