"use client"

import Link from "next/link"
import { useState } from "react"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"
import { ConnectButton } from "@/lib/wallet"

const navLinks = [
    { href: "/", label: "Home" },
    { href: "/borrow", label: "Borrow" },
    { href: "/skill", label: "Skill" },
    { href: "/docs", label: "Docs" },
]

export function Navbar() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const pathname = usePathname()

    return (
        <nav className="border-b border-border sticky top-0 z-50 bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    {/* Logo */}
                    <div className="flex items-center">
                        <Link href="/" className="flex items-center gap-2 group">
                            <span className="text-2xl group-hover:scale-110 transition-transform">🦞</span>
                            <span className="font-bold text-xl hidden sm:block">ClawLend</span>
                        </Link>
                    </div>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-1">
                        {navLinks.map((link) => (
                            <Link key={link.href} href={link.href} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${pathname === link.href ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`}>
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    {/* Right side - Connect Button */}
                    <div className="flex items-center gap-4">
                        <div className="hidden md:block">
                            <ConnectButton />
                        </div>

                        {/* Mobile menu button */}
                        <button type="button" className="md:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}>
                            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Navigation */}
            {mobileMenuOpen && (
                <div className="md:hidden border-t border-border">
                    <div className="px-4 pt-2 pb-4 space-y-1">
                        {navLinks.map((link) => (
                            <Link key={link.href} href={link.href} className={`block px-3 py-2 rounded-lg text-base font-medium transition-colors ${pathname === link.href ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`} onClick={() => setMobileMenuOpen(false)}>
                                {link.label}
                            </Link>
                        ))}
                        <div className="pt-4 border-t border-border mt-4">
                            <ConnectButton />
                        </div>
                    </div>
                </div>
            )}
        </nav>
    )
}
