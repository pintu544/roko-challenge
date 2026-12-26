import type { NextConfig } from 'next'
const config: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  experimental: { cpus: 1 },
  poweredByHeader: false,
  devIndicators: false,
}
export default config
