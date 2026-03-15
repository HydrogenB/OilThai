/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  // Disable eslint during build (handled separately)
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Disable TypeScript errors during build (handled separately)
  typescript: {
    ignoreBuildErrors: false,
  },
};

module.exports = nextConfig;
