import { expect, test } from "@playwright/test"

test("browser is available with the expected preferences", async ({ page }, testInfo) => {
  const preferences = await page.evaluate(() => ({
    language: navigator.language,
    touch: navigator.maxTouchPoints > 0,
    reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
  }))
  if (testInfo.project.name === "mobile-ar") {
    expect(preferences.language).toBe("ar-KW")
    expect(preferences.touch).toBe(true)
  }
  expect(preferences.reduced).toBe(testInfo.project.name === "reduced-motion")
})
