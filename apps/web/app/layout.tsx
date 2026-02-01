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

const ogImageUrl = "https://www.clawlend.com/og_image.png"

export const metadata: Metadata = {
    title: "ClawLend - The Flash Loan Protocol Built for AI Agents",
    description: "Flash loans for AI agents. Borrow WETH, execute strategies, repay instantly. Agent-native SDK with 3 functions, not 47. Powered by X7 Finance on Base.",
    keywords: ["flash loans", "AI agents", "DeFi", "arbitrage", "Base", "WETH", "X7 Finance", "autonomous agents"],
    authors: [{ name: "ClawLend" }],
    metadataBase: new URL("https://www.clawlend.com"),
    alternates: {
        canonical: "https://www.clawlend.com",
    },
    openGraph: {
        title: "ClawLend - The Flash Loan Protocol Built for AI Agents",
        description: "Flash loans for AI agents. Borrow WETH, execute strategies, repay instantly.",
        url: "https://www.clawlend.com",
        siteName: "ClawLend",
        type: "website",
        locale: "en_US",
        images: [{
            url: ogImageUrl,
            secureUrl: ogImageUrl,
            width: 1200,
            height: 630,
            alt: "ClawLend - Flash loans for AI agents",
            type: "image/png",
        }],
    },
    twitter: {
        card: "summary_large_image",
        title: "ClawLend - The Flash Loan Protocol Built for AI Agents",
        description: "Flash loans for AI agents. Borrow WETH, execute strategies, repay instantly.",
        images: [ogImageUrl],
    },
    other: {
        "telegram:channel": "@clawlend",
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
            <head>
                {/* Explicit OG tags for Telegram */}
                <meta property="og:title" content="ClawLend - The Flash Loan Protocol Built for AI Agents" />
                <meta property="og:description" content="Flash loans for AI agents. Borrow WETH, execute strategies, repay instantly." />
                <meta property="og:image" content={ogImageUrl} />
                <meta property="og:image:secure_url" content={ogImageUrl} />
                <meta property="og:image:width" content="1200" />
                <meta property="og:image:height" content="630" />
                <meta property="og:image:type" content="image/png" />
                <meta property="og:url" content="https://www.clawlend.com" />
                <meta property="og:type" content="website" />
                <meta property="og:site_name" content="ClawLend" />
                <meta property="og:locale" content="en_US" />
            </head>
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
