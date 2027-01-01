import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";
import { openDemo, test } from "./helpers";

/** What a program can tell about how well a page works for people who hear it or use only keys. */
async function expectAccessible(page: Page, where: string) {
  await page.waitForLoadState("networkidle");
  await expect(page.locator(".animate-pulse")).toHaveCount(0);
  const { violations } = await new AxeBuilder({ page }).analyze();
  const found = violations.flatMap(({ id, nodes }) =>
    nodes.map((n) => `${id}: ${n.target.join(" ")} ${n.failureSummary?.split("\n")[1]?.trim()}`)
  );
  // Every page is looked at, so that one run finds all of them.
  expect.soft(found, where).toEqual([]);
}

test("the front page works with a screen reader", async ({ page }) => {
  await page.goto("/");
  await expectAccessible(page, "front");
  await page.getByRole("button", { name: "Sign in", exact: true }).first().click();
  await expectAccessible(page, "sign in");
  for (const path of ["market", "market/bitcoin"]) {
    await page.goto(`/${path}`);
    await expectAccessible(page, `${path} without an account`);
  }
});

// In parts of a few pages, as GitHub's computers need up to two seconds for each and a test has thirty.
const PAGES = [
  ["", "dashboard", "portfolio", "portfolio/native", "portfolio/history"],
  [
    "portfolio/taxes",
    "portfolio/targets",
    "portfolio/nfts",
    "portfolio/fees",
    "portfolio/losses",
    "portfolio/where-kept",
    "portfolio/spent",
  ],
  [
    "portfolio/fixing",
    "portfolio/set-aside",
    "portfolio/accountant",
    "portfolio/never-sold",
    "portfolio/earned",
    "portfolio/together",
    "portfolio/buy-more",
    "portfolio/children",
  ],
  [
    "portfolio/checkup",
    "portfolio/crash",
    "portfolio/timing",
    "portfolio/sell-plan",
    "portfolio/loans",
    "portfolio/inflation",
  ],
  [
    "portfolio/family-sheet",
    "portfolio/sell",
    "portfolio/compare",
    "portfolio/plan",
    "portfolio/notes",
  ],
  [
    "portfolio/year",
    "market",
    "market/bitcoin",
    "portfolio/0xf629cbd94d3791c9250152bd8dfbdf380e2a3b9c",
  ],
  [
    "market/compare",
    "market/famous-wallets",
    "market/famous-wallets/tether",
    "market/big-moves",
    "market/today",
  ],
  [
    "market/convert/bitcoin-to-eur",
    "market/what-if/bitcoin",
    "market/buying-regularly/bitcoin",
    "market/fees",
    "market/stablecoins",
    "market/records",
    "market/safety-checklist",
    "market/practice",
    "guides/learn-crypto",
    "guides/quiz",
  ],
  [
    "market/check-address",
    "market/scam-check",
    "market/calendar",
    "market/how-bumpy/ethereum",
    "market/mood",
  ],
  [
    "market/bitcoin-share",
    "market/new-names",
    "market/exchange-fees",
    "market/check-website",
    "market/what-is-this-transaction",
    "market/which-wallet",
    "market/move-off-exchange",
    "market/wrong-address",
    "market/scammed",
    "market/could-i-sell",
    "market/still-alive",
    "market/wallet-asks",
    "market/free-coins",
    "market/test-my-backup",
    "market/change-network",
    "market/coin-dropped",
    "market/crypto-atm",
    "market/unstake",
    "market/lost-device",
    "market/stuck-payment",
    "market/inherited",
    "market/too-good",
    "market/send-abroad",
    "market/met-online",
    "market/account-locked",
    "market/moving-abroad",
    "market/give-to-charity",
    "market/crypto-card",
    "market/divorce",
    "market/paid-in-crypto",
    "market/retirement",
    "market/is-it-insured",
    "market/secure-my-accounts",
    "market/real-message",
    "market/tax-letter",
    "market/exchange-bankrupt",
    "market/give-to-family",
    "market/take-crypto",
    "market/trust-exchange",
    "market/family-scam",
    "market/borrowed-trading",
    "market/order-types",
    "market/buy-with-crypto",
    "market/get-paid",
    "market/how-much",
    "guides/what-happens-to-my-coins-if-i-die",
    "market/bitcoin-funds",
    "market/mining",
    "market/on-this-day",
    "market/live-off-coins",
    "market/halving",
    "market/coins-to-come",
    "tools",
    "shared",
  ],
  [
    "market/profit",
    "market/loan",
    "market/staking",
    "market/bitcoin-months",
    "market/price-box?coin=bitcoin",
    "market/as-large-as/bitcoin/ethereum",
    "guides/crypto-taxes-in-spain",
    "alerts",
    "wallets",
    "wallets/permissions",
    "settings",
    "help",
  ],
  ["guides", "guides/crypto-words", "guides/what-is-a-stablecoin", "privacy", "nowhere"],
];
const AT_ONCE = 7;
const PARTS = PAGES.flatMap((pages) =>
  Array.from({ length: Math.ceil(pages.length / AT_ONCE) }, (_, i) =>
    pages.slice(i * AT_ONCE, (i + 1) * AT_ONCE)
  )
);
const LOOKS = ["dark", "light"];
for (const [look, paths] of LOOKS.flatMap((l) => PARTS.map((p) => [l, p] as const))) {
  test(`works with a screen reader, in ${look}: ${paths.map((p) => p || "home").join(", ")}`, async ({
    page,
    context,
    baseURL,
  }) => {
    await context.addCookies([{ name: "nexus-look", value: look, url: baseURL! }]);
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-look", look);
    await openDemo(page);
    for (const path of paths) {
      await page.goto(`/${path}`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expectAccessible(page, path || "home");
    }
  });
}

test("every window works with a screen reader", async ({ page }) => {
  await page.goto("/");
  await openDemo(page);
  const windows: Array<[string, string]> = [
    ["portfolio", "Give feedback"],
    ["portfolio", "Make a picture to share"],
    ["portfolio/native", "Add a purchase"],
    ["portfolio/native", "Add a sale"],
    ["portfolio/history", "Import from a file"],
    ["portfolio/history", "Write down a move"],
    ["market", "Set an alert for"],
    ["market/compare", "Change"],
    ["settings", "Restore a backup"],
    ["settings", "Delete my account and all data"],
  ];
  for (const [path, button] of windows) {
    await page.goto(`/${path}`);
    const opener = page.getByRole("button", { name: button }).first();
    await opener.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expectAccessible(page, button);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    // Whoever uses the keyboard goes on where they were.
    await expect.soft(opener, button).toBeFocused();
  }
});

test("the keyboard reaches everything, and always shows where it is", async ({ page }) => {
  await page.goto("/");
  await openDemo(page);
  for (const path of ["", "portfolio", "market", "alerts", "settings"]) {
    await page.goto(`/${path}`);
    await page.waitForLoadState("networkidle");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    const hidden: string[] = [];
    for (let i = 0; i < 45; i++) {
      await page.keyboard.press("Tab");
      const problem = await page.evaluate(() => {
        const at = document.activeElement;
        if (!at || at === document.body) return null;
        // A radio button or a file field is drawn by the label around it.
        const shown = at.closest("label") ?? at;
        const { left, top, right, bottom } = shown.getBoundingClientRect();
        // The middle of the part that is on the screen, as a table can be larger than that.
        const x = (Math.max(left, 0) + Math.min(right, innerWidth)) / 2;
        const y = (Math.max(top, 0) + Math.min(bottom, innerHeight)) / 2;
        const over = document.elementFromPoint(x, y);
        const isVisible = over !== null && (shown.contains(over) || over.contains(shown));
        return isVisible
          ? null
          : `${at.tagName} ${at.getAttribute("aria-label") ?? at.textContent}`;
      });
      if (problem) hidden.push(problem);
    }
    expect.soft(hidden, path || "home").toEqual([]);
  }
});
