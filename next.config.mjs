// Pictures uploaded in the admin are served by the backend; let the optimiser resize those too.
const backend = process.env.BACKEND_API_URL ? new URL(process.env.BACKEND_API_URL) : null

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  experimental: { serverActions: { bodySizeLimit: '4mb' } },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
      ],
    }]
  },
  images: {
    // Each picture is resized for the visitor's screen and sent as WebP.
    minimumCacheTTL: 604800,
    remotePatterns: backend ? [{ protocol: backend.protocol.slice(0, -1), hostname: backend.hostname, port: backend.port, pathname: '/files/**' }] : [],
  },
}

export default nextConfig
