import type { NextConfig } from "next";

// Cross-origin isolation is required for SharedArrayBuffer (used by several
// WASM runtimes). "credentialless" still allows CDN scripts (Pyodide, Three.js).
const isolationHeaders = [
  { key: "Cross-Origin-Embedder-Policy", value: "credentialless" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: isolationHeaders }];
  },
};

export default nextConfig;
