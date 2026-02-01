import type { NextConfig } from "next"

const nextConfig: NextConfig = {
    reactStrictMode: true,
    cacheComponents: true,
    experimental: {
        dynamicOnHover: true,
        useCache: true,
        turbopackFileSystemCacheForDev: true,
    },
}

export default nextConfig
