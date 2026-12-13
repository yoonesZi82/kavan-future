import type { NextConfig } from "next"

// Host-only upstream (contract paths start with /api/). Strip a legacy `/api`
// suffix so the rewrite can never produce /api/api/... (see lib/api/base-url.ts).
const apiHost = (
  process.env.NEXT_PUBLIC_API_BASE_URL?.trim() || "http://127.0.0.1:8000"
)
  .replace(/\/+$/, "")
  .replace(/\/api$/i, "")
  .replace(/\/+$/, "")

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Backend contract paths END WITH A SLASH (/api/portfolio/phase1/). Without
  // this, Next 308-redirects /api/backend/x/ -> /api/backend/x before the
  // rewrite, and the upstream would receive a slash-less path.
  skipTrailingSlashRedirect: true,
  transpilePackages: [
    "@workspace/ui",
    "@workspace/chart",
    "lightweight-charts-drawing",
  ],
  // Legacy / mistaken post-login targets — dashboard lives at `/`.
  async redirects() {
    return [
      { source: "/dashboard", destination: "/", permanent: false },
      { source: "/dashboard/:path*", destination: "/", permanent: false },
    ]
  },
  // * Same-origin proxies — browser must not call upstream (CORS on deploy)
  async rewrites() {
    return [
      // Contract paths end with "/": keep it explicitly
      // (/api/backend/portfolio/phase1/ -> {host}/api/portfolio/phase1/).
      {
        source: "/api/backend/:path*/",
        destination: `${apiHost}/api/:path*/`,
      },
      {
        source: "/api/backend/:path*",
        destination: `${apiHost}/api/:path*`,
      },
      {
        source: "/api/market-chart",
        destination:
          "https://widget-data.bitycle.com/c1/api/exchange/widget_data",
      },
      {
        source: "/api/market-flow",
        destination: "https://tradersarena.ir/data/market0",
      },
      {
        source: "/api/tsetmc-overview",
        destination:
          "https://cdn.tsetmc.com/api/MarketData/GetMarketOverview/1",
      },
      {
        source: "/api/ime-cdc",
        destination: "https://dataapi.ime.co.ir/api/CDC/CDCTrades",
      },
    ]
  },
}

export default nextConfig
