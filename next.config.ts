import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PGlite ships WASM + data files that must not be bundled
  serverExternalPackages: ["@electric-sql/pglite", "exceljs"],
  // Routes used Vietnamese slugs before; keep links already shared with the group working
  redirects() {
    const tripPaths: [string, string][] = [
      ["them", "add"],
      ["khoan/:id", "expenses/:id"],
      ["gop-quy", "contribute"],
      ["chon-ten", "choose-name"],
      ["ngay", "days"],
      ["quy", "fund"],
      ["tat-toan", "settlement"],
      ["nhat-ky", "activity"],
      ["xuat-excel", "export"],
    ];
    return [
      ...tripPaths.map(([from, to]) => ({ source: `/t/:slug/${from}`, destination: `/t/:slug/${to}`, permanent: false })),
      { source: "/admin/dang-nhap", destination: "/admin/login", permanent: false },
      { source: "/admin/trip-moi", destination: "/admin/trips/new", permanent: false },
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
