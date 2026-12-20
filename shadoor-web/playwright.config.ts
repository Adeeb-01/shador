import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL: "http://localhost:3000",
    channel: "chrome",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", testIgnore: '**/phone.spec.ts', use: { ...devices["Desktop Chrome"] } },
    { name: "mobile-ar", use: { ...devices["Pixel 7"], locale: "ar-KW" } },
    { name: "reduced-motion", testIgnore: '**/phone.spec.ts', use: { ...devices["Desktop Chrome"], reducedMotion: "reduce" } },
  ],
})
