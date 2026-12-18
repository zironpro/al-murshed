import path from "node:path";
import type { NextConfig } from "next";
import { defaultLocale, enabledLocales, locales } from "./i18n/config";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Minimal self-contained server in .next/standalone, used by the Dockerfile (Dokploy). Vercel ignores it.
  output: "standalone",
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [70, 75, 85],
  },
  async headers() {
    // Self-hosted fonts never change in place (rename the file to ship a new version).
    return [{ source: "/fonts/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
  async redirects() {
    // Default locale. The language toggle switches between /en and /ar.
    const unpublished = locales.filter((l) => !enabledLocales.includes(l));
    return [
      { source: "/", destination: `/${defaultLocale}`, permanent: false },
      // Built-but-unpublished languages (none at the moment) fall back to English.
      ...unpublished.flatMap((l) => [
        { source: `/${l}`, destination: `/${defaultLocale}`, permanent: false },
        { source: `/${l}/:path*`, destination: `/${defaultLocale}`, permanent: false },
      ]),
    ];
  },
  turbopack: {
    root: path.resolve("."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
