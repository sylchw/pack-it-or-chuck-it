import { defineConfig, devices } from "@playwright/test";
import { ORIGIN, PORT } from "./e2e/origin";

export default defineConfig({
  testDir: "e2e",
  // Phones in tests have answered the age question with No; e2e/spicy.spec.ts starts from a fresh phone.
  use: {
    baseURL: ORIGIN,
    storageState: { cookies: [], origins: [{ origin: ORIGIN, localStorage: [{ name: "pic.adult", value: "no" }] }] },
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] }, testMatch: /phase3\.spec\.ts/ },
  ],
  webServer: {
    command: `npm run dev -- --port ${PORT} --strictPort`,
    url: ORIGIN,
    reuseExistingServer: true,
  },
});
