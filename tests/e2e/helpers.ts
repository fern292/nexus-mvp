import { randomInt } from "node:crypto";
import { test as base, expect, type Page } from "@playwright/test";

/**
 * Every test is another visitor. From one address they would run into the limit on how often
 * someone can sign in within a minute.
 */
export const test = base.extend({
  context: async ({ context }, run) => {
    const address = `10.${randomInt(256)}.${randomInt(256)}.${randomInt(256)}`;
    await context.route("**/api/auth/**", (route) =>
      route.continue({ headers: { ...route.request().headers(), "x-forwarded-for": address } })
    );
    await run(context);
  },
});

/** Sign in to the demo from the front page, with the wallet it brings along. */
export async function openDemo(page: Page, { tour = false } = {}) {
  await page.getByRole("button", { name: "Try the demo" }).click();
  await page.getByRole("button", { name: "Open the demo" }).click();
  await expect(page.getByText("You're using a demo wallet")).toBeVisible();
  if (!tour) await page.getByRole("button", { name: "No, thanks" }).click();
}

export async function shot(page: Page, name: string, project: string) {
  // Wait for the font, for colors that were still fading, and for whatever was still loading.
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
  await expect(page.locator(".animate-pulse")).toHaveCount(0);
  await expect(page.getByText("[object Object]")).toHaveCount(0);
  const window = page.viewportSize()!;
  // A phone picture shows the whole page. Making the window that tall keeps the bar at the bottom.
  if (project === "phone") {
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.setViewportSize({ width: window.width, height });
  }
  await page.screenshot({ path: `test-results/screenshots/${project}-${name}.png` });
  await page.setViewportSize(window);
}

/** The layout must fit: nothing may make the page scroll sideways. Says what sticks out if it does. */
export async function expectNoSidewaysScroll(page: Page, where = "") {
  const tooWide = await page.evaluate(() => {
    const { scrollWidth, clientWidth } = document.documentElement;
    if (scrollWidth <= clientWidth) return [];
    return [
      `${scrollWidth - clientWidth} too wide`,
      ...[...document.querySelectorAll("body *")]
        .filter((e) => e.getBoundingClientRect().right > clientWidth + 1)
        .slice(0, 6)
        .map((e) => `${e.tagName} ${e.textContent?.slice(0, 60)}`),
    ];
  });
  expect.soft(tooWide, where || page.url()).toEqual([]);
}
