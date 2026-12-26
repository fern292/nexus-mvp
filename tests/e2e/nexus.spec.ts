import { expect, test, type Page } from "@playwright/test";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";

/** Give the page a browser wallet that behaves like MetaMask, lower-case addresses included. */
async function installWallet(page: Page, { declines = false } = {}) {
  const account = privateKeyToAccount(generatePrivateKey());
  await page.exposeFunction("signWithTestKey", (message: string) =>
    account.signMessage({ message })
  );
  await page.addInitScript(
    ({ address, declines }) => {
      const w = window as unknown as Record<string, unknown>;
      w.ethereum = {
        isMetaMask: true,
        request: async ({ method, params }: { method: string; params?: string[] }) => {
          if (method === "eth_requestAccounts") return [address];
          if (method === "eth_chainId") return "0x1";
          if (method === "personal_sign") {
            if (declines) throw Object.assign(new Error("User rejected"), { code: 4001 });
            return (w.signWithTestKey as (m: string) => Promise<string>)(params![0]);
          }
          throw new Error(`Unexpected ${method}`);
        },
      };
    },
    { address: account.address.toLowerCase(), declines }
  );
}

/** The layout must fit: nothing may make the page scroll sideways. */
async function expectNoSidewaysScroll(page: Page) {
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(extra).toBeLessThanOrEqual(0);
}

const shot = (page: Page, name: string, project: string) =>
  page.screenshot({
    path: `test-results/screenshots/${project}-${name}.png`,
    // The sidebar is as tall as the window, so desktop pictures stop where the window does.
    fullPage: project === "phone",
  });

test("a visitor can look around the demo", async ({ page }, { project }) => {
  const problems: string[] = [];
  page.on("pageerror", (err) => problems.push(err.message));
  page.on("console", (line) => {
    if (line.text().includes("Content Security Policy")) problems.push(line.text());
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Ethereum wallets are worth/);
  await expectNoSidewaysScroll(page);
  await shot(page, "landing", project.name);

  await page.getByRole("button", { name: "Try the demo" }).click();
  await expect(page.getByText("You're in the demo")).toBeVisible();
  await expect(page.getByRole("cell", { name: "Ethereum" }).first()).toBeVisible();
  await expect(page.getByText("Portfolio value")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "home", project.name);

  await page.goto("/dashboard");
  await expect(page.locator(".recharts-area-curve")).toBeVisible();
  await expect(page.getByText("Recent activity")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "dashboard", project.name);

  await page.goto("/portfolio");
  await expect(page.getByRole("row")).toHaveCount(10);
  await shot(page, "portfolio", project.name);
  await expectNoSidewaysScroll(page);
  await page.getByLabel("Search tokens").fill("enjin");
  await expect(page.getByRole("row")).toHaveCount(2);
  await page.getByLabel("Search tokens").fill("nothing like this");
  await expect(page.getByText("No tokens match")).toBeVisible();

  await page.goto("/wallets");
  await expect(page.getByText("Main wallet")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "wallets", project.name);

  await page.goto("/alerts");
  await expect(page.getByText("Aave drops 10% in 24 hours")).toBeVisible();
  await page.getByRole("button", { name: "Check now" }).click();
  await expect(page.getByText("Checked 3. 1 fired.")).toBeVisible();
  await expect(page.getByText("Aave dropped 12.6%")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "alerts", project.name);

  await page.getByRole("button", { name: "Leave demo" }).click();
  await expect(page.getByText("Connect your wallet to see this page")).toBeVisible();
  expect(problems).toEqual([]);
});

test("a MetaMask user signs in and sees their tokens", async ({ page }, { project }) => {
  await installWallet(page);
  await page.goto("/");
  await page.getByRole("main").getByRole("button", { name: "Connect wallet" }).click();
  await shot(page, "connect", project.name);
  await page.getByRole("button", { name: /MetaMask/ }).click();

  // 1.25 ETH at $1,600, 12,000 ENJ at $0.015 and 40 LINK at $8.
  await expect(page.getByText("$2,500.00")).toBeVisible();
  await expect(page.getByRole("cell", { name: "Enjin Coin" })).toBeVisible();

  await page.goto("/wallets");
  const friend = "0x4444444444444444444444444444444444444444";
  await page.getByLabel("Address or ENS name").fill(friend);
  await page.getByLabel("Name (optional)").fill(`Friend ${project.name}`);
  await page.getByRole("button", { name: "Add wallet" }).click();
  const card = page.getByRole("listitem").filter({ hasText: friend });
  await expect(card.getByText("$3,200.00")).toBeVisible();
  await card.getByRole("button", { name: "Remove" }).click();
  await card.getByRole("button", { name: "Remove wallet" }).click();
  await expect(card).toHaveCount(0);

  await page.goto("/alerts");
  await page.getByRole("button", { name: "New alert" }).click();
  const tokens = page.getByLabel("Token", { exact: true });
  const link = await tokens.locator("option", { hasText: "Chainlink" }).getAttribute("value");
  await tokens.selectOption(link!);
  await page.getByLabel(/Price in dollars/).fill("7.5");
  await shot(page, "new-alert", project.name);
  await page.getByRole("button", { name: "Create alert" }).click();
  await expect(page.getByText("Chainlink goes above $7.50").first()).toBeVisible();
  await page.getByRole("button", { name: "Check now" }).click();
  await expect(page.getByText("Chainlink is above $7.50").first()).toBeVisible();
  await page
    .getByRole("button", { name: /^Delete: Chainlink/ })
    .first()
    .click();
  await expect(page.getByText("No alerts yet")).toBeVisible();

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByText("Connect your wallet to see this page")).toBeVisible();
});

test("declining in the wallet asks once and says what happened", async ({ page }) => {
  await installWallet(page, { declines: true });
  await page.goto("/");
  await page.getByRole("main").getByRole("button", { name: "Connect wallet" }).click();
  await page.getByRole("button", { name: /MetaMask/ }).click();
  await expect(page.getByText("You declined the request in your wallet.")).toBeVisible();
  await expect(page.getByRole("button", { name: /MetaMask/ })).toBeEnabled();
});

test("a script that isn't Nexus's own doesn't run", async ({ page }) => {
  const response = await page.goto("/");
  expect(response!.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  await page.evaluate(() => {
    document.body.insertAdjacentHTML(
      "beforeend",
      `<img alt="" src="/nothing-here" onerror="window.injected = true">`
    );
  });
  await page.waitForLoadState("networkidle");
  expect(await page.evaluate(() => "injected" in window)).toBe(false);
});
