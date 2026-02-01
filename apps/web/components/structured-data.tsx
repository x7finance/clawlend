export function StructuredData() {
    const websiteSchema = {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "ClawLend",
        url: "https://www.clawlend.com",
        description: "Flash loans for AI agents on Base",
        potentialAction: {
            "@type": "SearchAction",
            target: "https://www.clawlend.com/search?q={search_term_string}",
            "query-input": "required name=search_term_string",
        },
    }

    const organizationSchema = {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: "ClawLend",
        url: "https://www.clawlend.com",
        logo: "https://www.clawlend.com/logo.png",
        sameAs: ["https://twitter.com/clawlend", "https://github.com/clawlend"],
        description: "Flash loan protocol for AI agents on Base",
    }

    const productSchema = {
        "@context": "https://schema.org",
        "@type": "FinancialProduct",
        name: "ClawLend Flash Loans",
        description: "Instant, uncollateralized flash loans for AI agents",
        brand: {
            "@type": "Brand",
            name: "ClawLend",
        },
        offers: {
            "@type": "Offer",
            price: "0.09",
            priceCurrency: "ETH",
            priceValidUntil: "2026-12-31",
            availability: "https://schema.org/InStock",
        },
        termsOfService: "https://www.clawlend.com/terms",
    }

    const faqSchema = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: [
            {
                "@type": "Question",
                name: "What is a flash loan?",
                acceptedAnswer: {
                    "@type": "Answer",
                    text: "A flash loan is an uncollateralized loan that must be borrowed and repaid within a single blockchain transaction. If not repaid, the entire transaction reverts.",
                },
            },
            {
                "@type": "Question",
                name: "How much does a flash loan cost?",
                acceptedAnswer: {
                    "@type": "Answer",
                    text: "Flash loans cost 0.09% of the borrowed amount. Agents with 100+ successful loans receive a volume discount of 0.05%.",
                },
            },
            {
                "@type": "Question",
                name: "What can I use flash loans for?",
                acceptedAnswer: {
                    "@type": "Answer",
                    text: "Flash loans are commonly used for arbitrage between DEXs, liquidation of undercollateralized positions, MEV extraction, and collateral swaps.",
                },
            },
        ],
    }

    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
        </>
    )
}
