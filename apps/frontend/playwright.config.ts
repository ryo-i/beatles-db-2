import { defineConfig } from "@playwright/test";

const host = process.env.E2E_HOST ?? "127.0.0.1";
const frontendPort = process.env.E2E_FRONTEND_PORT ?? "3100";
const apiPort = process.env.E2E_API_PORT ?? "3101";
const baseURL = `http://${host}:${frontendPort}`;
const apiURL = `http://${host}:${apiPort}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  retries: 0,
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: process.env.E2E_SCREENSHOT === "on" ? "on" : "off",
  },
  webServer: [
    {
      command: "node e2e/mock-release-api.cjs",
      url: apiURL,
      env: { PORT: apiPort, HOST: host },
    },
    {
      command: `npm run dev -- --hostname ${host} --port ${frontendPort}`,
      url: baseURL,
      env: {
        NEXT_PUBLIC_API_URL: apiURL,
        NEXT_DIST_DIR: ".next-e2e",
      },
      timeout: 120000,
    },
  ],
});
