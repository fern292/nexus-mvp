/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // No need to tell everyone what this is made with.
  poweredByHeader: false,
  // Don't let `next dev` write an AGENTS.md into the repository.
  agentRules: false,
  experimental: { agentUpgrade: false },
  async redirects() {
    return [
      // Where the comparison lived when it was with Bitcoin alone.
      { source: "/portfolio/bitcoin", destination: "/portfolio/compare", permanent: false },
      // A page of its own until January 2027. Older notifications still lead there.
      { source: "/dashboard", destination: "/portfolio", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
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
      {
        // No other website may show a page of Folioheron inside its own, where it could hide a button
        // under something else. Only the price box may, which has nothing to press but a link.
        source: "/((?!embed/[^/]+$).*)",
        headers: [{ key: "X-Frame-Options", value: "DENY" }],
      },
    ];
  },
};

export default nextConfig;
