import { existsSync } from "node:fs";
import { availableParallelism } from "node:os";
import { defineConfig, devices } from "@playwright/test";

// End-to-end tests run against the static site built from the fixture content tree (tests/fixtures/content)
// with a fixture API snapshot. See scripts/e2e-build.sh.
// E2E_PORT lets parallel worktrees run the suite at once.
const PORT = Number(process.env.E2E_PORT ?? 4329);

// On GitHub Actions ubuntu-24.04 runners, Google Chrome and its system libraries are pre-installed on disk.
// Using the system binary saves 24–138 s of `playwright install --with-deps` per CI run with zero third-party actions.
// Set PLAYWRIGHT_USE_BUNDLED_CHROMIUM=1 to force Playwright's downloaded Chromium build.
function resolveSystemChrome(): string | undefined {
  if (!process.env.CI || process.env.PLAYWRIGHT_USE_BUNDLED_CHROMIUM === "1") return undefined;
  const candidates = [
    process.env.CHROME_BIN,
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium-browser",
    "/usr/bin/chromium",
  ].filter((p): p is string => Boolean(p));
  return candidates.find((p) => existsSync(p));
}

const executablePath = resolveSystemChrome();

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: process.env.CI ? Math.max(4, availableParallelism()) : undefined,
  timeout: 30000,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    javaScriptEnabled: true,
    ...(executablePath ? { launchOptions: { executablePath } } : {}),
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    {
      name: "chromium-nojs",
      use: { ...devices["Desktop Chrome"], javaScriptEnabled: false },
      // axe needs page scripts; static text, share-meta, pure CSS overflow/SVG/tap-target checks and server-rendered
      // board/info/derived-state/activity specs carry no JS vs no-JS branch.
      testIgnore: /(a11y|banned-word|share-meta|overflow|shrincs-figs|board-pages|info-pages|shared-fixes|derived-states|activity-list)\.spec\.ts/,
    },
  ],
  webServer: {
    command: `bash scripts/e2e-build.sh && bun scripts/serve-static.ts site/dist-e2e ${PORT}`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: false,
    timeout: 180000,
  },
});
