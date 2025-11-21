/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // สำหรับ GitHub Pages
  output: 'export',
  images: {
    unoptimized: true,
  },
  // สำหรับ base path (ถ้า deploy บน GitHub Pages)
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  assetPrefix: process.env.NEXT_PUBLIC_BASE_PATH || '',
  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
    };
    return config;
  },
};

module.exports = nextConfig;

