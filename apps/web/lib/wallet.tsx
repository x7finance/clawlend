"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { ethers } from "ethers"

interface WalletContextType {
    address: string | null
    connect: () => Promise<void>
    disconnect: () => void
    isConnecting: boolean
    provider: ethers.BrowserProvider | null
    signer: ethers.JsonRpcSigner | null
}

const WalletContext = createContext<WalletContextType | undefined>(undefined)

export function WalletProvider({ children }: { children: ReactNode }) {
    const [address, setAddress] = useState<string | null>(null)
    const [isConnecting, setIsConnecting] = useState(false)
    const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null)
    const [signer, setSigner] = useState<ethers.JsonRpcSigner | null>(null)

    useEffect(() => {
        const checkConnection = async () => {
            if (typeof window !== "undefined" && (window as any).ethereum) {
                try {
                    const provider = new ethers.BrowserProvider((window as any).ethereum)
                    const accounts = await provider.listAccounts()
                    if (accounts.length > 0) {
                        setAddress(accounts[0].address)
                        setProvider(provider)
                        const signer = await provider.getSigner()
                        setSigner(signer)
                    }
                } catch (err) {
                    console.error("Failed to check connection:", err)
                }
            }
        }
        checkConnection()
    }, [])

    const connect = async () => {
        setIsConnecting(true)
        try {
            if (typeof window === "undefined") {
                throw new Error("Window not available")
            }

            const ethereum = (window as any).ethereum

            if (!ethereum) {
                window.open("https://rainbow.me/download", "_blank")
                return
            }

            const provider = new ethers.BrowserProvider(ethereum)
            await provider.send("eth_requestAccounts", [])

            const accounts = await provider.listAccounts()
            if (accounts.length > 0) {
                setAddress(accounts[0].address)
                setProvider(provider)
                const signer = await provider.getSigner()
                setSigner(signer)
            }
        } catch (err) {
            console.error("Failed to connect:", err)
            alert("Failed to connect wallet. Please make sure Rainbow Wallet is installed.")
        } finally {
            setIsConnecting(false)
        }
    }

    const disconnect = () => {
        setAddress(null)
        setProvider(null)
        setSigner(null)
    }

    return <WalletContext.Provider value={{ address, connect, disconnect, isConnecting, provider, signer }}>{children}</WalletContext.Provider>
}

export function useWallet() {
    const context = useContext(WalletContext)
    if (context === undefined) {
        throw new Error("useWallet must be used within a WalletProvider")
    }
    return context
}

export function ConnectButton() {
    const { address, connect, disconnect, isConnecting } = useWallet()

    if (address) {
        return (
            <button onClick={disconnect} className="px-4 py-2 rounded-lg bg-muted text-sm font-medium hover:bg-muted/80 transition-colors">
                {address.slice(0, 6)}...{address.slice(-4)}
            </button>
        )
    }

    return (
        <button onClick={connect} disabled={isConnecting} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
            {isConnecting ? "Connecting..." : "Connect Wallet"}
        </button>
    )
}
