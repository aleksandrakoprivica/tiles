import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n.ts');

const nextConfig: NextConfig = {
  trailingSlash: false,
  outputFileTracingIncludes: {
    '/': ['./content/blog/**/*'],
    '/*': ['./content/blog/**/*'],
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    qualities: [75, 90, 92, 95],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },
  async redirects() {
    return [
      {
        source: '/',
        destination: '/sr',
        permanent: true,
      },
      {
        source: '/sr/mirror',
        destination: '/sr#kolekcije',
        permanent: true,
      },
      {
        source: '/en/mirror',
        destination: '/en#kolekcije',
        permanent: true,
      },
      {
        source: '/sr/configurator',
        destination: '/sr/konfigurator',
        permanent: true,
      },
      {
        source: '/en/konfigurator',
        destination: '/en/configurator',
        permanent: true,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
