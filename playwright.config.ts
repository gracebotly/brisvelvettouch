import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3140";

export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 3140",
    url: baseURL,
  },
});
