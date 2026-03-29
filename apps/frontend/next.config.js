/** @type {import('next').NextConfig} */
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '../../.env') });

// In this monorepo we keep tracing root at workspace level so Next can trace
// dependencies installed in the repo root node_modules.
const tracingRoot = path.resolve(__dirname, '../..');

const nextConfig = {
  distDir: process.env.VERCEL ? '.next' : undefined,
  reactCompiler: true,
  // No Vercel, o standalone não é necessário e o tracing é gerenciado pela plataforma.
  // No Docker, o standalone é obrigatório (veja Dockerfile).
  output: process.env.VERCEL ? undefined : 'standalone',
  // Mantemos consistência entre outputFileTracingRoot e turbopack.root para evitar avisos.
  outputFileTracingRoot: tracingRoot,
  turbopack: {
    root: tracingRoot,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'img.clerk.com',
      },
    ],
  },
};

module.exports = nextConfig;
