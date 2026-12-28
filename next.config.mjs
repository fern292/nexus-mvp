/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // No need to tell everyone what this is made with.
  poweredByHeader: false,
  // Don't let `next dev` write an AGENTS.md into the repository.
  agentRules: false,
  experimental: { agentUpgrade: false },
  async redirects() {
    // Where the comparison lived when it was with Bitcoin alone.
    return [{ source: "/portfolio/bitcoin", destination: "/portfolio/compare", permanent: false }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          // Folioheron uses none of these, so nothing that sneaks in can either.
          {
            key: "Permissions-Policy",
            value:
              "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
