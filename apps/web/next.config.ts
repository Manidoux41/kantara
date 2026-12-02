import type { NextConfig } from "next";
import { loadEnvConfig } from "@next/env";
import { resolve } from "node:path";
import createNextIntlPlugin from "next-intl/plugin";

loadEnvConfig(resolve(process.cwd(), "../.."));

const nextConfig: NextConfig = {
  outputFileTracingRoot: resolve(process.cwd(), "../.."),
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  typescript: { tsconfigPath: process.env.AGENCY_TEST_TSCONFIG ?? "tsconfig.json" },
  serverExternalPackages: ["@kantara/pdf-renderer", "@sparticuz/chromium", "playwright-core"],
  outputFileTracingIncludes: {
    "/api/agency/admin/contracts/**": [
      "./public/fonts/NotoSansKhmer.ttf",
      "../../node_modules/@sparticuz/chromium/bin/**",
      "../../node_modules/playwright-core/browsers.json",
    ],
    "/api/agency/dossiers/documents/**": [
      "./public/fonts/NotoSansKhmer.ttf",
      "../../node_modules/@sparticuz/chromium/bin/**",
      "../../node_modules/playwright-core/browsers.json",
    ],
    "/api/agency/team/employment/**": [
      "./public/fonts/NotoSansKhmer.ttf",
      "../../node_modules/@sparticuz/chromium/bin/**",
      "../../node_modules/playwright-core/browsers.json",
    ],
    "/api/demo/admin/contracts/**": [
      "./public/fonts/NotoSansKhmer.ttf",
      "../../node_modules/@sparticuz/chromium/bin/**",
      "../../node_modules/playwright-core/browsers.json",
    ],
    "/api/demo/team/employment/**": [
      "./public/fonts/NotoSansKhmer.ttf",
      "../../node_modules/@sparticuz/chromium/bin/**",
      "../../node_modules/playwright-core/browsers.json",
    ],
  },
  outputFileTracingExcludes: {
    "/*": ["../../.kantara-demo/**/*", "../../.kantara-team/**/*"],
  },
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withNextIntl = createNextIntlPlugin("./lib/i18n/request.ts");

export default withNextIntl(nextConfig);
