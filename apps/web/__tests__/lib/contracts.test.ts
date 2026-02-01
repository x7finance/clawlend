import { describe, test, expect } from "bun:test"
import { ethers } from "ethers"
import { CONTRACTS, LENDING_POOL_ABI, FLASH_LOAN_ABI, ERC20_ABI } from "../../lib/contracts"

describe("contract addresses", () => {
    test("LENDING_POOL is valid address", () => {
        expect(ethers.isAddress(CONTRACTS.LENDING_POOL)).toBe(true)
    })

    test("WETH is valid address", () => {
        expect(ethers.isAddress(CONTRACTS.WETH)).toBe(true)
    })

    test("USDC is valid address", () => {
        expect(ethers.isAddress(CONTRACTS.USDC)).toBe(true)
    })

    test("WETH is Base canonical address", () => {
        expect(CONTRACTS.WETH).toBe("0x4200000000000000000000000000000000000006")
    })
})

describe("ABI validation", () => {
    test("LENDING_POOL_ABI has required view functions", () => {
        const viewFunctions = ["getPoolBalance", "getAvailableLiquidity", "getUserDeposit"]
        for (const fn of viewFunctions) {
            const hasFunction = LENDING_POOL_ABI.some((sig) => sig.includes(`function ${fn}`))
            expect(hasFunction).toBe(true)
        }
    })

    test("ABIs are valid ethers interfaces", () => {
        expect(() => new ethers.Interface(LENDING_POOL_ABI)).not.toThrow()
        expect(() => new ethers.Interface(FLASH_LOAN_ABI)).not.toThrow()
        expect(() => new ethers.Interface(ERC20_ABI)).not.toThrow()
    })
})
