/** @type {import('next').NextConfig} */
const nextConfig = {
  // Set only by the Dockerfile, so Vercel and `pnpm start` keep the default output.
  output: process.env.BUILD_STANDALONE ? 'standalone' : undefined,
  experimental: {
    agentUpgrade: "security",
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'hebbkx1anhila5yf.public.blob.vercel-storage.com',
        pathname: '/**',
      },
    ],
  },
}

export default nextConfig
