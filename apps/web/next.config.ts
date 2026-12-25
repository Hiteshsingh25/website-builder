import * as path from 'node:path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  outputFileTracingRoot: path.join(__dirname, '../../'),
  transpilePackages: [
    '@website-builder/editor-schema',
    '@website-builder/site-components',
    '@website-builder/template-data',
  ],
};

export default nextConfig;
