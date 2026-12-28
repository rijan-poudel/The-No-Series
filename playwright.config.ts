import { defineConfig } from "@playwright/test";

const legacyDemo = Boolean(process.env.MONEY_E2E_LEGACY_DEMO);
const legacyPublic = Boolean(process.env.MONEY_E2E_LEGACY_PUBLIC);
const port = Number(process.env.MONEY_E2E_PORT) || 3211;

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: legacyDemo
    ? "**/journey.spec.ts"
    : legacyPublic
      ? "**/public.spec.ts"
      : "**/stitch.spec.ts",
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:" + port,
    browserName: "chromium",
    trace: "retain-on-failure",
  },
  webServer: {
    command: legacyDemo
      ? "npm run dev -- --hostname 127.0.0.1 -p " + port
      : "npm run start -- --hostname 127.0.0.1 -p " + port,
    url: "http://127.0.0.1:" + port + "/money",
    env: {
      ...(legacyDemo ? { MONEY_DEMO: "1" } : {}),
      NEXT_TELEMETRY_DISABLED: "1",
    },
    timeout: 120000,
  },
});
