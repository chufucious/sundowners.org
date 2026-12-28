// Local Lighthouse audit: `bun run test:lighthouse` (builds first).
// Covers every page in the sitemap, so new articles are included automatically.
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { chromium } = require("@playwright/test");

const origin = "http://localhost:4193";
const sitemap = readFileSync(join(__dirname, "static/sitemap.xml"), "utf8");
const url = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(
  ([, loc]) => origin + new URL(loc).pathname,
);

module.exports = {
  ci: {
    collect: {
      // vite preview resolves extensionless URLs; LHCI's own static server 404s on them.
      startServerCommand: "bun run preview --port 4193 --strictPort",
      startServerReadyPattern: "localhost:4193",
      url,
      numberOfRuns: 1,
      chromePath: process.env.CHROME_PATH || chromium.executablePath(),
      settings: { chromeFlags: "--headless=new" },
    },
    assert: {
      assertions: {
        "categories:accessibility": ["error", { minScore: 0.9 }],
        "categories:best-practices": ["error", { minScore: 0.95 }],
        "categories:seo": ["error", { minScore: 0.95 }],
        // Varies with the machine and its load, so it warns instead of failing.
        "categories:performance": ["warn", { minScore: 0.8 }],
      },
    },
    // Reports stay on this machine.
    upload: { target: "filesystem", outputDir: "lighthouse-report" },
  },
};
