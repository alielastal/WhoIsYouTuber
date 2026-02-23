/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
  images: {
    domains: ['yt3.googleusercontent.com', 'yt3.ggpht.com'],
  },
}

module.exports = nextConfig
