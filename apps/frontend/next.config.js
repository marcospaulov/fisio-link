/** @type {import('next').NextConfig} */
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '../../.env') });

// In CI/Vercel builds, keep root inside the app directory to avoid Turbopack
// workspace inference errors. For local Docker/monorepo builds, use repo root.
const tracingRoot = process.env.VERCEL ? __dirname : path.resolve(__dirname, '../..');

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
