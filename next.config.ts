import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PGlite ships WASM + data files that must not be bundled
  serverExternalPackages: ["@electric-sql/pglite", "exceljs"],
  // Routes used Vietnamese slugs before; keep links already shared with the group working
  redirects() {
    return [
      { source: "/admin/dang-nhap", destination: "/admin/login", permanent: false },
    ];
  },
  turbopack: {
    root: path.resolve(import.meta.dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
