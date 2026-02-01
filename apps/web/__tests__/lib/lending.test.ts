import { describe, test, expect } from "bun:test"
import { ethers } from "ethers"
import { formatTokenAmount, parseTokenAmount, formatAddress } from "../../hooks/useLending"

describe("lending utilities", () => {
    describe("formatTokenAmount", () => {
        test("formats 18 decimal tokens correctly", () => {
            const oneEth = BigInt("1000000000000000000")
            expect(formatTokenAmount(oneEth)).toBe("1.0")
        })

        test("formats fractional amounts", () => {
            const halfEth = BigInt("500000000000000000")
            expect(formatTokenAmount(halfEth)).toBe("0.5")
        })

        test("formats large amounts", () => {
            const hundredEth = BigInt("100000000000000000000")
            expect(formatTokenAmount(hundredEth)).toBe("100.0")
        })

        test("handles 6 decimal tokens (USDC)", () => {
            const oneUsdc = BigInt("1000000")
            expect(formatTokenAmount(oneUsdc, 6)).toBe("1.0")
        })

        test("handles zero", () => {
            expect(formatTokenAmount(0n)).toBe("0")
        })

        test("handles string input", () => {
            expect(formatTokenAmount("1000000000000000000")).toBe("1.0")
        })

        test("handles empty/null gracefully", () => {
            expect(formatTokenAmount("")).toBe("0")
            // @ts-expect-error testing invalid input
            expect(formatTokenAmount(null)).toBe("0")
        })
    })

    describe("parseTokenAmount", () => {
        test("parses whole numbers", () => {
            expect(parseTokenAmount("1")).toBe(BigInt("1000000000000000000"))
        })

        test("parses decimals", () => {
            expect(parseTokenAmount("0.5")).toBe(BigInt("500000000000000000"))
        })

        test("parses with 6 decimals (USDC)", () => {
            expect(parseTokenAmount("1", 6)).toBe(BigInt("1000000"))
        })

        test("handles empty string", () => {
            expect(parseTokenAmount("")).toBe(0n)
        })

        test("handles invalid input", () => {
            expect(parseTokenAmount("abc")).toBe(0n)
        })

        test("parses negative numbers (ethers allows it)", () => {
            expect(parseTokenAmount("-1")).toBe(BigInt("-1000000000000000000"))
        })
    })

    describe("formatAddress", () => {
        test("truncates address correctly", () => {
            const addr = "0x4eE199B7DFED6B96402623BdEcf2B1ae2f3750Dd"
            expect(formatAddress(addr)).toBe("0x4eE1...50Dd")
        })

        test("handles lowercase address", () => {
            const addr = "0x4ee199b7dfed6b96402623bdecf2b1ae2f3750dd"
            expect(formatAddress(addr)).toBe("0x4ee1...50dd")
        })
    })
})

describe("flash loan calculations", () => {
    const FEE_BPS = 9 // 0.09%
    const BPS_DENOMINATOR = 10000

    function calculateFee(amount: bigint): bigint {
        return (amount * BigInt(FEE_BPS)) / BigInt(BPS_DENOMINATOR)
    }

    test("calculates 0.09% fee correctly", () => {
        const oneEth = ethers.parseEther("1")
        const fee = calculateFee(oneEth)
        expect(fee).toBe(ethers.parseEther("0.0009"))
    })

    test("calculates fee for 100 ETH", () => {
        const amount = ethers.parseEther("100")
        const fee = calculateFee(amount)
        expect(fee).toBe(ethers.parseEther("0.09"))
    })

    test("total repay = amount + fee", () => {
        const amount = ethers.parseEther("50")
        const fee = calculateFee(amount)
        const totalRepay = amount + fee
        expect(totalRepay).toBe(ethers.parseEther("50.045"))
    })
})
