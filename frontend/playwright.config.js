import { defineConfig, devices } from "@playwright/test";

/**
 * Playwright E2E configuration.
 *
 * Boots the real backend (Express + MongoDB) and the real frontend
 * (Vite dev server) and drives them both through an actual browser,
 * covering the "Login -> core happy path" flow required by the
 * capstone handbook's testing strategy.
 *
 * Requires a reachable MongoDB instance via MONGO_URI (the backend
 * webServer entry below inherits the environment it's launched with,
 * so CI sets MONGO_URI to a service container - see .github/workflows/ci.yml).
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "list" : "html",
  timeout: 30_000,
  use: {
    baseURL: "http://localhost:5173",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: [
    {
      command: "npm run dev",
      cwd: "../backend",
      url: "http://localhost:4000/health",
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
      env: {
        NODE_ENV: "development",
        PORT: "4000",
        MONGO_URI: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/capstone_e2e",
        JWT_SECRET: process.env.JWT_SECRET || "e2e_test_jwt_secret",
        JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || "e2e_test_refresh_secret",
        JWT_EXPIRES_IN: "15m",
        JWT_REFRESH_EXPIRES_IN: "7d",
        CLIENT_ORIGIN: "http://localhost:5173",
        RATE_LIMIT_MAX: "1000",
      },
    },
    {
      command: "npm run dev -- --port 5173",
      url: "http://localhost:5173",
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
      env: {
        VITE_API_URL: "http://localhost:4000/api/v1",
      },
    },
  ],
});
