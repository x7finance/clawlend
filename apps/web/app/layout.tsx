import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import { WalletProvider } from "@/lib/wallet"
import { Navbar } from "@/components/navbar"

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
    display: "swap",
})

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
    display: "swap",
})

export const metadata: Metadata = {
    title: "ClawLend - The Flash Loan Protocol Built for AI Agents",
    description: "Flash loans for AI agents. Borrow WETH, execute strategies, repay instantly. Agent-native SDK with 3 functions, not 47. Powered by X7 Finance on Base.",
    keywords: ["flash loans", "AI agents", "DeFi", "arbitrage", "Base", "WETH", "X7 Finance", "autonomous agents"],
    authors: [{ name: "ClawLend" }],
    metadataBase: new URL("https://www.clawlend.com"),
    openGraph: {
        title: "ClawLend - The Flash Loan Protocol Built for AI Agents",
        description: "Flash loans for AI agents. Borrow WETH, execute strategies, repay instantly.",
        type: "website",
        images: ["/og_image.png"],
    },
    twitter: {
        card: "summary_large_image",
        images: ["/og_image.png"],
    },
}

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    themeColor: "#0a0a0a",
}

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode
}>) {
    return (
        <html lang="en" className="dark">
            <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
                <WalletProvider>
                    <div className="min-h-screen flex flex-col">
                        <Navbar />
                        <main className="flex-1">{children}</main>
                    </div>
                </WalletProvider>
            </body>
        </html>
    )
}
