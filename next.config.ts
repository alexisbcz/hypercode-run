import type { NextConfig } from "next";

// Cross-origin isolation is required for SharedArrayBuffer (used by several
// WASM runtimes). "credentialless" still allows CDN scripts (Pyodide, Three.js).
// In production the site is a static export served by Cloudflare Pages, which
// applies the same headers from public/_headers; next dev applies them here.
const isolationHeaders = [
  { key: "Cross-Origin-Embedder-Policy", value: "credentialless" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const isExport = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  ...(isExport
    ? { output: "export" }
    : { headers: async () => [{ source: "/:path*", headers: isolationHeaders }] }),
  images: { unoptimized: true },
};

export default nextConfig;
