import { readFileSync } from "node:fs";
import { strFromU8, unzipSync } from "fflate";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import writeExcelFile from "write-excel-file/node";
import { createHmac } from "node:crypto";
import { expect, type Locator, type Page } from "@playwright/test";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { expectNoSidewaysScroll, openDemo, shot, test } from "./helpers";
import { es } from "@/lib/es";
import { fr } from "@/lib/fr";
import { pt } from "@/lib/pt";
import { CORE_VALUE, VALUES } from "@/lib/values";
import { OWNER_KEY } from "./owner.mjs";

/** Give the page a browser wallet that behaves like MetaMask, lower-case addresses included. */
async function installWallet(page: Page, { declines = false, key = generatePrivateKey() } = {}) {
  const account = privateKeyToAccount(key);
  await page.exposeFunction("signWithTestKey", (message: string) =>
    account.signMessage({ message })
  );
  await page.addInitScript(
    ({ address, declines }) => {
      const w = window as unknown as Record<string, unknown>;
      localStorage.setItem("nexus:tour:account", "seen");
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
  return account.address;
}

/** Count sounds and vibrations instead of only making them. */
async function listenIn(page: Page) {
  await page.addInitScript(() => {
    const felt = { sounds: [] as number[], vibrations: 0 };
    Object.assign(window, { felt });
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      felt.sounds.push(this.buffer!.duration);
      return start.apply(this, args);
    };
    navigator.vibrate = () => {
      felt.vibrations++;
      return true;
    };
  });
}
const felt = (page: Page) =>
  page.evaluate(() => {
    const { sounds, vibrations } = (
      window as unknown as { felt: { sounds: number[]; vibrations: number } }
    ).felt;
    return { sounds: sounds.length, vibrations };
  });
/** The handful lasts about a second, and the shower for bigger amounts more than one and a half. */
const lastSound = (page: Page) =>
  page.evaluate(() => {
    const { sounds } = (window as unknown as { felt: { sounds: number[] } }).felt;
    return sounds.length === 0 ? "none" : sounds[sounds.length - 1] > 1.4 ? "many" : "few";
  });

/** A finger that moves sideways over something, at the pace of a hand, and lets go. */
async function swipe(page: Page, on: Locator, by: number) {
  const box = (await on.boundingBox())!;
  const touch = await page.context().newCDPSession(page);
  const y = box.y + box.height / 2;
  const at = (x: number) => ({ touchPoints: [{ x, y }] });
  const from = box.x + box.width - 60;
  await touch.send("Input.dispatchTouchEvent", { type: "touchStart", ...at(from) });
  for (let step = 1; step <= 10; step++) {
    await touch.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      ...at(from + (by * step) / 10),
    });
    await page.waitForTimeout(20);
  }
  // At rest before it lets go. The browser takes a tap right after a flick for "stop scrolling".
  await page.waitForTimeout(150);
  await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await touch.detach();
}

/** Under the coins, in one of the groups that are closed at first. */
async function openTool(page: Page, name: string) {
  const group = page.locator("details", {
    has: page.getByRole("link", { name, exact: true, includeHidden: true }),
  });
  await group.locator("summary").click();
  await group.getByRole("link", { name, exact: true }).click();
}

/** Buttons on a wide screen, a list on a phone. */
async function choosePortfolio(page: Page, name: string) {
  const tabs = page.getByRole("group", { name: "Choose a portfolio" });
  const list = page.getByRole("combobox", { name: "Portfolio" });
  await expect(tabs.or(list).filter({ visible: true })).toBeVisible();
  if (await tabs.isVisible()) await tabs.getByRole("button", { name, exact: true }).click();
  else await list.selectOption({ label: name });
}

test("a visitor can look around the demo", async ({ page }, { project }) => {
  // The longest walk of all, which takes GitHub's computers twice as long as others.
  test.setTimeout(90_000);
  const problems: string[] = [];
  page.on("pageerror", (err) => problems.push(err.message));
  page.on("console", (line) => {
    if (line.text().includes("Content Security Policy")) problems.push(line.text());
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "See your whole portfolio from above."
  );
  await expectNoSidewaysScroll(page);
  await shot(page, "landing", project.name);
  const screen = page.viewportSize()!;
  await page.setViewportSize({
    width: screen.width,
    height: project.name === "phone" ? 4200 : 2500,
  });
  await shot(page, "landing-whole", project.name);
  await page.setViewportSize(screen);

  await expect(page.getByRole("heading", { name: CORE_VALUE })).toBeVisible();
  await page.getByRole("link", { name: "About", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("About Folioheron");
  for (const { title } of VALUES)
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "about", project.name);
  await page.goto("/");

  await page.getByRole("button", { name: "Try the demo" }).click();
  const signing = page.getByRole("dialog", { name: "Try the demo" });
  await expect(signing).toContainText("The coins are pretend");
  await expectNoSidewaysScroll(page);
  await shot(page, "demo-wallet", project.name);
  await signing.getByText("What happens when I open it?").click();
  await expect(
    signing.getByText("Sign in to Folioheron. This is free and moves no funds.")
  ).toBeVisible();
  await expect(signing.getByText(/^0x[0-9a-fA-F]{4}/)).toBeVisible();
  await signing.getByRole("button", { name: "Cancel" }).click();
  await expect(signing).toHaveCount(0);
  await openDemo(page);
  await expect(page.getByText("Total value")).toBeVisible();
  // Aave fell the most, so it is among what moved the total.
  await expect(
    page.getByRole("listitem").filter({ hasText: /^AAVE/, visible: true })
  ).toContainText("-$92.45");
  await expect(page.locator(".recharts-area-curve")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "home", project.name);

  await expect(page.getByText("Recent activity")).toBeVisible();
  await expect(page.getByRole("button", { name: "One month" })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
  await page.getByRole("button", { name: "One day" }).click();
  await expect(page.getByRole("button", { name: "One day" })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
  await page.getByRole("button", { name: "One month" }).click();
  // A line for each price, on screens with room for them.
  await expect(page.getByRole("img", { name: /7 days/ })).toHaveCount(
    project.name === "phone" ? 0 : 10
  );
  const size = page.viewportSize()!;
  await page.setViewportSize({ width: size.width, height: project.name === "phone" ? 4200 : 2500 });
  await shot(page, "portfolio-whole", project.name);
  const taxes = page.locator("details", { hasText: "Taxes and records" });
  await expect(taxes.getByRole("link", { name: "Tax report" })).toBeHidden();
  await taxes.locator("summary").click();
  await expect(taxes.getByRole("link", { name: "Tax report" })).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "portfolio-tools", project.name);
  await page.setViewportSize(size);

  // The dashboard was a page of its own once. Notifications from then still lead somewhere.
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/portfolio$/);
  // Ten coins, two of which are in two places, and the header.
  await expect(page.getByRole("row")).toHaveCount(11);
  await expect(page.getByRole("button", { name: /^My wallets .*Synced/ })).toBeVisible();
  await shot(page, "portfolio", project.name);
  await expectNoSidewaysScroll(page);
  await page.getByLabel("Search tokens").fill("enjin");
  await expect(page.getByRole("row")).toHaveCount(2);
  await page.getByLabel("Search tokens").fill("nothing like this");
  await expect(page.getByText("No tokens match")).toBeVisible();

  await page.getByRole("button", { name: /^Long term .*By hand/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Portfolio");
  await expect(page.getByRole("row")).toHaveCount(4);
  await expectNoSidewaysScroll(page);
  await shot(page, "by-hand", project.name);
  await page.getByLabel("Find a token to add").fill("enj");
  await page.getByRole("button", { name: /Enjin Coin/ }).click();
  await page.getByLabel("Amount of ENJ").fill("10000");
  await expect(page.getByText(/^Worth \$15/)).toBeVisible();
  await expect(page.getByRole("alert").getByText("This coin shows signs of a scam")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "add-token", project.name);
  await page.getByRole("button", { name: "Add token", exact: true }).click();
  await expect(page.getByRole("row", { name: /Enjin Coin.*Signs of a scam/ })).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "scam-mark", project.name);

  await page.getByRole("button", { name: "Edit Enjin Coin" }).click();
  await page.getByLabel("Amount of ENJ").fill("20000");
  await expectNoSidewaysScroll(page);
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("row", { name: /20,000 ENJ/ })).toBeVisible();

  // Syncing swaps the typed amounts for the wallet's, and turning it off brings them back.
  await page.getByRole("button", { name: "Sync with a wallet" }).click();
  await expect(page.getByText("The 4 tokens you typed in are kept")).toBeVisible();
  await page.getByRole("button", { name: "Demo savings", exact: true }).click();
  await expect(page.getByRole("cell", { name: /^Uniswap/ })).toBeVisible();
  await expect(page.getByText(/20,000 ENJ/)).toHaveCount(0);
  await shot(page, "synced", project.name);
  await page.getByRole("button", { name: "Turn sync off" }).click();
  await page.getByRole("button", { name: "Keep it by hand" }).click();
  await expect(page.getByRole("row", { name: /20,000 ENJ/ })).toBeVisible();
  await page.goto("/portfolio");
  await expect(page.getByText("Long term, with amounts you typed in")).toBeVisible();
  await choosePortfolio(page, "All portfolios");
  await expect(page.getByText("Everything in your 2 portfolios")).toBeVisible();

  await page.goto("/wallets");
  await expect(page.getByRole("listitem").filter({ hasText: "Demo wallet" })).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "wallets", project.name);
  // A real wallet can be followed from the demo, read from Ethereum like for everyone.
  const friend = "0x4444444444444444444444444444444444444444";
  await page.getByLabel("Address or ENS name").fill(friend);
  await page.getByRole("button", { name: "Add wallet" }).click();
  const card = page.getByRole("listitem").filter({ hasText: friend });
  await expect(card.getByText(/^\$3,2\d\d/)).toBeVisible();

  await page.goto("/alerts");
  await expect(page.getByText("Chainlink goes above $7.40")).toBeVisible();
  await page.getByRole("button", { name: "Check now" }).click();
  await expect(page.getByText("Checked 3. 1 fired.")).toBeVisible();
  await expect(page.getByText("Chainlink is above $7.40")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "alerts", project.name);

  // An alert outlives the portfolio its token was in, and a new one can still be set for it.
  await page.goto("/portfolio");
  await choosePortfolio(page, "My wallets");
  await page.getByRole("button", { name: "Delete portfolio" }).click();
  await page.getByRole("button", { name: "Delete My wallets" }).click();
  await expect(page.getByRole("button", { name: "Delete My wallets" })).toHaveCount(0);
  await page.goto("/alerts");
  await expect(page.getByText("Chainlink goes above $7.40")).toBeVisible();
  await page.getByRole("button", { name: "New alert" }).click();
  await expect(page.getByRole("button", { name: /^Bitcoin/ })).toBeVisible();
  await page.getByLabel("Find a token to watch").fill("uni");
  await page.getByRole("button", { name: /^Uniswap/ }).click();
  await page.getByLabel(/Price in dollars/).fill("3");
  await expectNoSidewaysScroll(page);
  await shot(page, "new-alert-any", project.name);
  await page.getByRole("button", { name: "Create alert" }).click();
  await expect(page.getByText("Uniswap goes above $3.00")).toBeVisible();

  // A rise can be more than 100%.
  await page.getByRole("button", { name: "New alert" }).click();
  await page.getByRole("button", { name: /^24-hour rise/ }).click();
  await page.getByLabel("Find a token to watch").fill("uni");
  await page.getByRole("button", { name: /^Uniswap/ }).click();
  await page.getByLabel("Rise in percent").fill("150");
  await shot(page, "new-alert-rise", project.name);
  await page.getByRole("button", { name: "Create alert" }).click();
  await expect(page.getByText("Uniswap rises 150% in 24 hours")).toBeVisible();

  // One about everything needs no token.
  await page.getByRole("button", { name: "New alert" }).click();
  await page.getByRole("button", { name: /^My total falls/ }).click();
  await expect(page.getByLabel("Find a token to watch")).toHaveCount(0);
  await page.getByLabel("Drop in percent").fill("15");
  await expectNoSidewaysScroll(page);
  await shot(page, "new-alert-total", project.name);
  await page.getByRole("button", { name: "Create alert" }).click();
  await expect(page.getByText("All your coins together fall 15% in 24 hours")).toBeVisible();

  // One about what sending costs only needs a network.
  await page.getByRole("button", { name: "New alert" }).click();
  await page.getByRole("button", { name: /^Cheap to send/ }).click();
  await page.getByLabel("Network", { exact: true }).selectOption("Ethereum");
  await expect(page.getByText(/^A plain transaction costs about \$0\.03/)).toBeVisible();
  await page.getByLabel("Fee in USD").fill("0.02");
  await expectNoSidewaysScroll(page);
  await shot(page, "new-alert-fee", project.name);
  await page.getByRole("button", { name: "Create alert" }).click();
  await expect(page.getByText("Sending on Ethereum costs $0.02 or less")).toBeVisible();
  await expect(page.getByText(/^Watching · Now at \$0\.03/)).toBeVisible();

  // One about round numbers needs nothing at all.
  await page.getByRole("button", { name: "New alert" }).click();
  await page.getByRole("button", { name: /^Milestones/ }).click();
  await expect(page.getByText(/^You hear about each number once/)).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "new-alert-milestone", project.name);
  await page.getByRole("button", { name: "Create alert" }).click();
  await expect(page.getByText("All your coins together pass a round number")).toBeVisible();

  // Leaving asks first, as there is no way back to it.
  await page.getByRole("button", { name: "Leave demo" }).click();
  const leaving = page.getByRole("dialog", { name: "Leave the demo?" });
  await expectNoSidewaysScroll(page);
  await shot(page, "leave-demo", project.name);
  await leaving.getByRole("button", { name: "Leave anyway" }).click();
  await expect(page.getByText("Sign in to see this page")).toBeVisible();
  expect(problems).toEqual([]);
});

test("someone without an account can look around", async ({ page }, { project }) => {
  await page.goto("/");
  await page.getByRole("main").getByRole("link", { name: "Market Watch" }).click();
  await expect(page.getByRole("heading", { name: "Market Watch" })).toBeVisible();
  await expect(page.getByText("Look around freely")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "market-visitor", project.name);

  // What needs an account asks for one, and nothing else happens.
  const dialog = page.getByRole("dialog", { name: "Sign in", exact: true });
  for (const name of ["Add a coin", "Watch list"]) {
    await page.getByRole("button", { name, exact: true }).click();
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  }

  await page
    .getByRole("link", { name: /^Bitcoin/ })
    .first()
    .click();
  // The tall phone picture made every coin's page load ahead at once, and this one waits its turn.
  await expect(page.getByRole("heading", { name: "Bitcoin", exact: true })).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByRole("heading", { name: "Key numbers" })).toBeVisible();
  await expect(page.getByText("Look around freely")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "coin-visitor", project.name);
  await page.getByRole("button", { name: "Set an alert" }).click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");

  await page.getByRole("link", { name: "Compare with another coin" }).click();
  await expect(page.getByRole("heading", { name: "Compare two coins" })).toBeVisible();
  await page.goto("/portfolio");
  await expect(page.getByText("Sign in to see this page")).toBeVisible();
});

test("search engines can read the pages open to all, and are kept off the rest", async ({
  page,
  browser,
  baseURL,
}) => {
  const complaints: string[] = [];
  page.on("console", (m) => /hydrat|did not match/i.test(m.text()) && complaints.push(m.text()));
  page.on("pageerror", (err) => complaints.push(err.message));
  // Whoever comes first makes Folioheron read them.
  await page.goto("/market");
  await expect(page.getByRole("link", { name: "Kaspa" }).first()).toBeVisible();
  await page.goto("/market/famous-wallets");
  await expect(page.getByRole("link", { name: /^Tether/ })).toBeVisible();
  await page.goto("/market/kaspa");
  await expect(page.getByText("Kaspa is money & more.")).toBeVisible();
  // Now that everything is there, the browser has to agree with what the server wrote, also when
  // minutes went by in between.
  await page.clock.setSystemTime(Date.now() + 3 * 60_000);
  for (const path of [
    "/",
    "/market",
    "/market/kaspa",
    "/market/famous-wallets",
    "/market/famous-wallets/tether",
    "/market/big-moves",
    "/market/today",
    "/market/convert/kaspa-to-eur",
  ]) {
    await page.goto(path);
    await expect(page.getByRole("button", { name: "Sign in" }).first()).toBeVisible();
    await page.waitForLoadState("networkidle");
  }
  expect(complaints).toEqual([]);

  const plain = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const reader = await plain.newPage();
  const robots = reader.locator('meta[name="robots"]');
  const canonical = reader.locator('link[rel="canonical"]');
  await reader.goto("/");
  await expect(reader.getByRole("heading", { level: 1 })).toBeVisible();
  await reader.goto("/market");
  await expect(reader.getByRole("link", { name: "Kaspa" }).first()).toBeVisible();
  await reader.goto("/market/kaspa?from=somewhere");
  await expect(reader.getByText("Kaspa is money & more.")).toBeVisible();
  await expect(reader).toHaveTitle("Kaspa (KAS) price and chart | Folioheron");
  await expect(robots).toHaveAttribute("content", "index, follow");
  await expect(canonical).toHaveAttribute("href", /\/market\/kaspa$/);
  // A shared link shows this coin's own picture. Any other page has the one of Folioheron.
  const picture = reader.locator('meta[property="og:image"]');
  await expect(picture).toHaveAttribute("content", /\/coins\/kaspa\/preview\?lang=en$/);
  const drawn = await page.request.get((await picture.getAttribute("content"))!);
  expect(drawn.headers()["content-type"]).toBe("image/png");
  expect((await drawn.body()).readUInt32BE(16)).toBe(1200);
  await reader.goto("/market/famous-wallets/tether");
  await expect(reader.getByText("50,000 BTC")).toBeVisible();
  await expect(picture).toHaveAttribute("content", /share\.png/);
  for (const path of ["/portfolio", "/settings", "/market/no-such-coin", "/portfolio/kaspa"]) {
    await reader.goto(path);
    await expect(robots).toHaveAttribute("content", "noindex");
    await expect(canonical).toHaveCount(0);
  }
  await plain.close();
  expect(await (await page.request.get("/sitemap.xml")).text()).toContain("/market/kaspa</loc>");
  expect(await (await page.request.get("/robots.txt")).text()).toContain("/sitemap.xml");
});

test("what the server writes is right in other time zones too", async ({ browser, baseURL }) => {
  for (const timezoneId of ["America/Los_Angeles", "Pacific/Auckland"]) {
    const context = await browser.newContext({ timezoneId, baseURL });
    const page = await context.newPage();
    const complaints: string[] = [];
    page.on("pageerror", (err) => complaints.push(err.message));
    for (const path of ["/", "/market", "/market/kaspa", "/market/famous-wallets/tether"]) {
      await page.goto(path);
      await expect(page.getByRole("button", { name: "Sign in" }).first()).toBeVisible();
      await page.waitForLoadState("networkidle");
    }
    expect(complaints).toEqual([]);
    await context.close();
  }
});

test("a button pressed before the page is ready still works", async ({ page }) => {
  // The scripts come late, as on a slow phone.
  let letThrough = () => {};
  const waiting = new Promise<void>((resolve) => (letThrough = resolve));
  await page.route("**/_next/static/**/*.js*", async (route) => {
    await waiting;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  const dialog = page.getByRole("dialog", { name: "Sign in", exact: true });
  await page.getByRole("main").getByRole("button", { name: "Start my portfolio" }).click();
  await expect(dialog).toHaveCount(0);
  letThrough();
  await expect(dialog).toBeVisible();
});

test("anyone can look at famous wallets, and someone signed in can follow them", async ({ page }, {
  project,
}) => {
  await page.goto("/market");
  await page.getByRole("link", { name: "Famous wallets" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Famous wallets");
  await expect(page.getByRole("link", { name: /^Tether/ })).toContainText(/\$2\.5\d?B/);
  await expectNoSidewaysScroll(page);
  await shot(page, "famous", project.name);
  await page.getByRole("link", { name: /^Tether/ }).click();
  await expect(page.getByText("50,000 BTC")).toBeVisible();
  const tell = page.getByRole("switch", { name: "Tell me about big moves" });
  await tell.click();
  await expect(page.getByRole("dialog", { name: "Sign in", exact: true })).toBeVisible();

  await page.goto("/market/famous-wallets/binance");
  await expect(page.getByText("Ethereum Name Service")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "famous-binance", project.name);

  await page.goto("/");
  await openDemo(page);
  await page.goto("/market/famous-wallets/tether");
  await tell.click();
  await expect(tell).toBeChecked();
  const from = page.getByRole("button", { name: "From $1 million" });
  await from.click();
  await expect(from).toHaveAttribute("aria-pressed", "true");
  await expectNoSidewaysScroll(page);
  await shot(page, "famous-tether", project.name);
  await page.getByRole("link", { name: "All famous wallets" }).click();
  await expect(page.getByRole("link", { name: /^Tether/ })).toContainText("Following");

  // They are with the other alerts too.
  await page.goto("/alerts");
  const followed = page.getByRole("region", { name: "Famous wallets you follow" });
  await expect(followed).toContainText("Moves from $1 million");
  await expectNoSidewaysScroll(page);
  await shot(page, "alerts-famous", project.name);
  await followed.getByRole("button", { name: "Stop following Tether" }).click();
  await expect(followed).toContainText("None yet.");
});

test("a visitor watches the market", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.getByRole("link", { name: "Market", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Market Watch");

  // A hundred at a time, the largest first, and the header.
  const rows = page.getByRole("row");
  await expect(rows).toHaveCount(101);
  await expect(rows.nth(1)).toContainText("Bitcoin");
  await expect(rows.nth(1)).toContainText("$992B");
  await expect(rows.nth(1).getByRole("img", { name: /in 7 days/ })).toBeVisible();
  const today = page.getByRole("region", { name: "The market today" });
  await expect(today).toContainText("$1.8T");
  await expect(today).toContainText("18 of 100, extreme fear");
  await expect(today.getByRole("listitem").first()).toContainText("+9.40%");
  await expectNoSidewaysScroll(page);
  await shot(page, "market", project.name);
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText("Page 2 of 10")).toBeVisible();

  if (project.name === "phone") await page.getByLabel("Sort by").selectOption({ label: "24h %" });
  else await page.getByRole("button", { name: "24h %" }).click();
  await expect(rows.nth(1)).toContainText("Kaspa");
  await expect(page.getByText("Page 1 of 10")).toBeVisible();
  if (project.name === "phone") await page.getByRole("button", { name: "High to low" }).click();
  else await page.getByRole("button", { name: "24h %" }).click();
  await expect(rows.nth(1)).toContainText("Chainlink");

  // One category, and back to all of them.
  await page.getByLabel("Category").selectOption({ label: "Layer 1 networks" });
  await expect(rows).toHaveCount(4);
  await expect(today).toHaveCount(0);
  await expectNoSidewaysScroll(page);
  await shot(page, "market-category", project.name);
  await page.getByLabel("Category").selectOption({ label: "All categories" });
  await expect(rows).toHaveCount(101);

  await page.getByLabel("Search coins").fill("kas");
  await expect(rows).toHaveCount(2);
  await page.getByRole("button", { name: "Watch Kaspa" }).click();
  await expect(page.getByRole("button", { name: "Watch Kaspa" })).toHaveAttribute(
    "aria-pressed",
    "true"
  );

  // Into the portfolio that is kept by hand, as the other one shows what the wallets hold.
  await page.getByRole("button", { name: "Add Kaspa to a portfolio" }).click();
  await page.getByLabel(/How much KAS/).fill("1000");
  await expect(page.getByText("Worth $24.30 now")).toBeVisible();
  await shot(page, "market-add", project.name);
  await page.getByRole("button", { name: "Add to portfolio", exact: true }).click();
  await expect(page.getByText("Added Kaspa to Long term.")).toBeVisible();

  await page.getByRole("button", { name: "Set an alert for Kaspa" }).click();
  const alertForm = page.getByRole("dialog", { name: "Alert for Kaspa" });
  await expect(alertForm.getByText("Now at $0.0243")).toBeVisible();
  await alertForm.getByLabel("Price in dollars").fill("0.05");
  await expectNoSidewaysScroll(page);
  await shot(page, "market-alert", project.name);
  await alertForm.getByRole("button", { name: "Create alert" }).click();
  await expect(alertForm).toHaveCount(0);
  await expect(page.getByText("Alert set: Kaspa goes above $0.05.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Set an alert for Kaspa, 1 set" })).toBeFocused();

  await page.getByRole("button", { name: "Add a coin" }).click();
  await page.getByLabel("Contract address").fill("DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263");
  await shot(page, "market-import", project.name);
  await page.getByRole("button", { name: "Add coin", exact: true }).click();
  await expect(page.getByText("Added Bonk.")).toBeVisible();
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(1)).toContainText("BONK");
  await page.getByRole("button", { name: "Remove Bonk" }).click();
  await expect(page.getByText("You haven't added a coin yet")).toBeVisible();

  await page.getByRole("button", { name: "Watch list" }).click();
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(1)).toContainText("Kaspa");
  await expectNoSidewaysScroll(page);
  await shot(page, "market-watched", project.name);

  await page.goto("/portfolio");
  await expect(page.getByRole("row", { name: /Kaspa/ })).toContainText("$24.30");
  await page.goto("/alerts");
  await expect(page.getByText("Kaspa goes above $0.05")).toBeVisible();

  // The coin's own page, and back to the list as it was left.
  await page.getByRole("link", { name: "Market", exact: true }).click();
  await page.getByLabel("Search coins").fill("kaspa");
  await page.getByRole("row").getByRole("link", { name: "Kaspa" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Kaspa");
  await expect(page).toHaveTitle(/Kaspa/);
  const mine = page.getByRole("region", { name: "Your Kaspa" });
  await expect(mine).toContainText("1,000 KAS");
  await expect(mine).toContainText("$24.30");
  await expect(page.getByText("Kaspa is money & more.")).toBeVisible();
  await expect(page.getByText("A second paragraph.")).toHaveCount(0);
  await page.getByRole("button", { name: "Read more" }).click();
  await expect(page.getByText("A second paragraph.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Website", exact: true })).toHaveAttribute(
    "rel",
    /noreferrer/
  );
  await expect(page.getByText("in a week")).toBeVisible();
  await page.getByRole("button", { name: "One year" }).click();
  await expect(page.getByText("in a year")).toBeVisible();
  await expect(page.getByRole("button", { name: "Alerts: 1" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Watch" })).toHaveAttribute("aria-pressed", "true");
  await expectNoSidewaysScroll(page);
  await shot(page, "coin", project.name);
  await page.getByRole("link", { name: "Market Watch" }).click();
  await expect(page.getByLabel("Search coins")).toHaveValue("kaspa");
  await expect(page.getByRole("row")).toHaveCount(2);
});

test("a visitor sees how a coin did since they bought it", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio");
  await expect(page.getByText("from coins you sold")).toBeVisible();
  await expect(page.getByText("since you bought", { exact: true })).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "portfolio-gain", project.name);
  await page.getByRole("link", { name: "Ethereum", exact: true }).first().click();
  await expect(page).toHaveURL(/\/portfolio\/native$/);
  const eth = page.getByRole("region", { name: "Your Ethereum" });
  await expect(eth.getByText("Gain or loss")).toBeVisible();
  await expect(eth.getByRole("listitem")).toHaveCount(3);
  const price = page.getByRole("region", { name: "Price" });
  await price.getByRole("button", { name: "Show when you bought or sold" }).click();
  await expect(price.locator("[data-mark=BUY]")).toHaveCount(3);
  await expect(price.getByText("You bought", { exact: true })).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "holding", project.name);
  await page.getByRole("main").getByRole("link", { name: "Portfolio" }).click();

  // A coin that is kept by hand, added without saying when it was bought.
  await choosePortfolio(page, "Long term");
  await page.getByLabel("Find a token to add").fill("enj");
  await page.getByRole("button", { name: /Enjin Coin/ }).click();
  await page.getByLabel("Amount of ENJ").fill("100");
  await page.getByLabel(/When did you buy it/).fill("2025-03-14");
  await expect(page.getByRole("button", { name: /^Use \$/ })).toBeVisible();
  await shot(page, "add-token-bought", project.name);
  await page.getByLabel(/When did you buy it/).fill("");
  await page.getByRole("button", { name: "Add token", exact: true }).click();
  const row = page.getByRole("row", { name: /Enjin Coin/ });
  await expect(row).toContainText("100 ENJ");

  // Anywhere on the row will do. The demo wallet has some too.
  await row.getByRole("cell").nth(1).or(row.getByText("100 ENJ")).last().click();
  const enj = page.getByRole("region", { name: "Your Enjin Coin" });
  await expect(enj).toContainText("48,350 ENJ");
  await expect(enj).toContainText("what 100 ENJ of these cost");
  const add = enj.getByRole("button", { name: "Add a purchase" });
  await add.click();
  const form = page.getByRole("dialog", { name: "When you bought Enjin Coin" });
  await expect(form.getByLabel(/How much ENJ/)).toHaveValue("100");
  await expect(form.getByRole("radio", { name: "Part of what I have" })).toBeChecked();
  await form.getByLabel(/When did you buy/).fill("2025-03-14");
  await form.getByRole("button", { name: /^Use \$/ }).click();
  await expect(form.getByLabel(/What did you pay/)).not.toHaveValue("");
  await form.getByLabel(/What did you pay/).fill("10");
  await shot(page, "purchase", project.name);
  await form.getByRole("button", { name: "Save purchase" }).click();
  await expect(form).toHaveCount(0);
  await expect(enj).not.toContainText("of these cost");
  await expect(enj).toContainText("48,350 ENJ");

  // New ones raise the total, and selling lowers it.
  await add.click();
  await form.getByLabel(/How much ENJ/).fill("50");
  await form.getByLabel(/When did you buy/).fill("2025-03-20");
  await form.getByLabel(/What did you pay/).fill("5");
  await form.getByRole("radio", { name: /New, add them to Long term/ }).check();
  await form.getByRole("button", { name: "Save purchase" }).click();
  await expect(enj).toContainText("48,400 ENJ");
  await enj.getByRole("button", { name: "Add a sale" }).click();
  const sale = page.getByRole("dialog", { name: "When you sold Enjin Coin" });
  await sale.getByLabel(/When did you sell/).fill("2025-04-01");
  await sale.getByLabel(/How much ENJ/).fill("500");
  await sale.getByLabel(/What did you get/).fill("50");
  await expect(sale.getByRole("radio", { name: /Yes, take them out of Long term/ })).toBeChecked();
  await sale.getByRole("button", { name: "Save sale" }).click();
  await expect(sale.getByRole("alert")).toContainText("only 150 ENJ");
  await sale.getByLabel(/How much ENJ/).fill("30");
  await sale.getByRole("button", { name: "Save sale" }).click();
  await expect(sale).toHaveCount(0);
  await expect(enj).toContainText("48,370 ENJ");
  await enj.getByRole("button", { name: "Edit the purchase of Mar 20, 2025" }).click();
  const edit = page.getByRole("dialog", { name: "Change this purchase" });
  await expect(edit).toContainText("This counts in Long term");
  await edit.getByRole("button", { name: "Delete" }).click();
  await expect(enj).toContainText("48,320 ENJ");
  await expectNoSidewaysScroll(page);

  // A wallet's amount can't be changed, so buying more than it has is pointed out.
  await add.click();
  await form.getByLabel(/How much ENJ/).fill("1000");
  await form.getByLabel(/When did you buy/).fill("2025-05-01");
  await form.getByLabel(/What did you pay/).fill("100");
  await form.getByRole("radio", { name: "Part of what I have" }).check();
  await form.getByRole("button", { name: "Save purchase" }).click();
  await expect(enj).toContainText("What about the other 1,000 ENJ?");
  await expectNoSidewaysScroll(page);
  await shot(page, "mismatch", project.name);
  await enj.getByRole("button", { name: "I have them: add to Long term" }).click();
  await expect(enj).not.toContainText("What about the other");
  await expect(enj).toContainText("49,320 ENJ");
});

test("a visitor imports what they bought from an exchange's file", async ({ page }, {
  project,
}) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio");
  await openTool(page, "Purchases and sales");
  await expect(page.getByRole("heading", { name: "Purchases and sales", level: 1 })).toBeVisible();
  const list = page.getByRole("region", { name: "All purchases and sales" });
  await expect(list.getByRole("listitem").first()).toBeVisible();
  const before = await list.getByRole("listitem").count();
  expect(before).toBeGreaterThan(4);

  await page.getByRole("button", { name: "Import from a file" }).click();
  const form = page.getByRole("dialog", { name: "Import purchases and sales" });
  await shot(page, "import", project.name);
  const choose = (name: string, text: string) =>
    form
      .locator("input[type=file]")
      .setInputFiles({ name, mimeType: "text/csv", buffer: Buffer.from(text) });
  await choose("holiday.csv", "Place,Weather\nRome,Sunny\n");
  await expect(form.getByRole("alert")).toContainText("doesn't know this kind of file");

  // Gemini gives an Excel file, which the browser reads as well.
  const heads = "Date,Type,Symbol,Specification,Trading Fee Rate (bps),Order ID";
  const excel = await writeExcelFile([
    [...heads.split(","), "USD Amount USD", "LINK Amount LINK"].map((value) => ({ value })),
    [
      { value: new Date("2025-03-04T00:00:00Z"), type: Date, format: "yyyy-mm-dd" },
      ...["Buy", "LINKUSD", "Limit", 40, 7, -142, 10].map((value) => ({ value })),
    ],
  ]).toBuffer();
  await form
    .locator("input[type=file]")
    .setInputFiles({ name: "gemini.xlsx", mimeType: "", buffer: excel });
  await expect(form.getByText("Found in Gemini")).toBeVisible();
  await expect(form.getByRole("listitem").filter({ hasText: "Chainlink" })).toContainText(
    "1 purchase"
  );

  const file = [
    "Transactions",
    "User,Someone Private,0000-1111",
    "ID,Timestamp,Transaction Type,Asset,Quantity Transacted,Price Currency,Price at Transaction,Subtotal,Total (inclusive of fees and/or spread),Fees and/or Spread,Notes",
    "1,2025-03-04 09:12:00 UTC,Buy,LINK,10,USD,$14.00,$140.00,$142.00,$2.00,Bought 10 LINK for $142.00 USD",
    "2,2025-05-20 16:45:10 UTC,Sell,LINK,-4,USD,$20.00,-$80.00,-$79.00,$1.00,Sold 4 LINK for $79.00 USD",
    "3,2025-05-21 16:45:10 UTC,Buy,BTC,0.01,USD,$90000,$900.00,$905.00,$5.00,Bought 0.01 BTC for $905.00 USD",
    "4,2025-06-01 08:00:00 UTC,Send,LINK,-3,USD,$20.00,-$60.00,-$60.00,$0.00,Sent 3 LINK",
    "5,2025-06-02 08:00:00 UTC,Staking Income,SOL,0.02,USD,$150,$3.00,$3.00,$0.00,",
    "6,2025-06-03 08:00:00 UTC,Deposit,USD,100,USD,$1,$100,$100,$0.00,",
  ].join("\n");
  const sent = page.waitForRequest("**/api/purchases/import");
  await choose("coinbase.csv", file);
  expect((await sent).postData()).not.toContain("Private");
  await expect(form.getByRole("listitem").filter({ hasText: "Chainlink" })).toContainText(
    "1 purchase and 1 sale"
  );
  await expect(form.getByRole("listitem").filter({ hasText: "Solana" })).toContainText("1 reward");
  await form.getByRole("checkbox", { name: /Bitcoin/ }).uncheck();
  await form.getByText("What is left out").click();
  await expect(form.getByText(/1 × money paid in or out/)).toBeVisible();
  await expect(form.getByLabel(/Which wallet or exchange/)).toHaveValue("Coinbase");
  await shot(page, "import-found", project.name);
  await expect(form.getByLabel(/Where did they come from/)).toHaveCount(0);
  await form.getByLabel(/Where did you send them/).fill("Ledger");
  const save = form.getByRole("button", { name: "Add 1 purchase, 1 sale, 1 reward and 1 move" });
  await expect(save).toBeDisabled();
  await form.getByRole("radio", { name: /Only add the history/ }).check();
  await save.click();
  await expect(form).toHaveCount(0);
  await expect(list.getByRole("listitem")).toHaveCount(before + 3);
  await expect(list).toContainText("Sold 4 LINK on May 20, 2025 in Coinbase");
  await expectNoSidewaysScroll(page);
  await shot(page, "history", project.name);

  await expect(page.getByText(/3 LINK.*Coinbase.*Ledger/).first()).toBeVisible();

  for (const [link, ending] of [
    ["everything for Excel", /^folioheron-.+\.xlsx$/],
    ["only this list as CSV", /^folioheron-.+\.csv$/],
  ] as const) {
    const download = page.waitForEvent("download");
    await page.getByRole("link", { name: link }).click();
    expect((await download).suggestedFilename()).toMatch(ending);
  }

  await page.getByRole("button", { name: "Undo adding 4" }).click();
  await expect(list.getByRole("listitem")).toHaveCount(before);

  await page.getByRole("link", { name: "tax report" }).click();
  await expect(page.getByRole("heading", { name: "US tax report", level: 1 })).toBeVisible();
  // The demo sold two coins, of which it kept one for over a year.
  for (const name of ["Short-term", "Long-term", "Rewards and staking"]) {
    await expect(page.getByRole("region", { name }).getByRole("listitem")).not.toHaveCount(0);
  }
  await expectNoSidewaysScroll(page);
  await shot(page, "taxes", project.name);
  const report = page.waitForEvent("download");
  await page.getByRole("link", { name: /Download \d+ for Excel/ }).click();
  expect((await report).suggestedFilename()).toMatch(/^folioheron-us-taxes-\d+\.xlsx$/);

  // Countries such as Canada count the average cost. The choice stays on this device.
  await page.getByRole("button", { name: "Average cost" }).click();
  await expect(page.getByRole("heading", { name: "Tax report at average cost" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Sales" }).getByRole("listitem")).not.toHaveCount(
    0
  );
  await expect(page.getByRole("region", { name: "Long-term" })).toHaveCount(0);
  await expectNoSidewaysScroll(page);
  await shot(page, "taxes-average", project.name);
  const average = page.waitForEvent("download");
  await page.getByRole("link", { name: /Download \d+ for Excel/ }).click();
  expect((await average).suggestedFilename()).toMatch(/^folioheron-average-cost-\d+\.xlsx$/);
  // The United Kingdom has its own matching, tax year and money.
  await page.getByRole("button", { name: "UK rules" }).click();
  await expect(page.getByRole("heading", { name: "UK tax report" })).toBeVisible();
  await expect(page.getByText(/^Gain or loss in 20\d\d\/\d\d$/).locator("+ dd")).toContainText("£");
  await expect(page.getByText("Average cost of the others").first()).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "taxes-uk", project.name);
  const uk = page.waitForEvent("download");
  await page.getByRole("link", { name: /^Download 20\d\d\/\d\d for Excel/ }).click();
  expect((await uk).suggestedFilename()).toMatch(/^folioheron-uk-taxes-\d+-\d\d-gbp\.xlsx$/);
  // Germany and Australia look at how long the coins were kept.
  await page.getByRole("button", { name: "German rules" }).click();
  await expect(page.getByRole("heading", { name: "German tax report" })).toBeVisible();
  await expect(page.getByText(/^Taxed in 20\d\d$/).locator("+ dd")).toContainText("€");
  await expectNoSidewaysScroll(page);
  await shot(page, "taxes-germany", project.name);
  await page.getByRole("button", { name: "Australian rules" }).click();
  await expect(page.getByText("Added to your income").locator("+ dd")).toContainText("A$");
  await shot(page, "taxes-australia", project.name);
  const australia = page.waitForEvent("download");
  await page.getByRole("link", { name: /^Download 20\d\d–\d\d for Excel/ }).click();
  expect((await australia).suggestedFilename()).toMatch(
    /^folioheron-australia-taxes-\d+-\d\d\.xlsx$/
  );
  // The others each look at something else: savings, everything together, 365 days, and months.
  for (const [rules, title, seen, name] of [
    ["Spanish rules", "Spanish tax report", /^Taxed in 20\d\d$/, "spain"],
    ["French rules", "French tax report", /^Sold for money$/, "france"],
    ["Portuguese rules", "Portuguese tax report", /^Tax-free$/, "portugal"],
    ["Brazilian rules", "Brazilian tax report", /^By month$/, "brazil"],
  ] as const) {
    await page.getByRole("button", { name: rules }).click();
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    await expect(page.getByText(seen).first()).toBeVisible();
    await expectNoSidewaysScroll(page);
    await shot(page, `taxes-${name}`, project.name);
    const file = page.waitForEvent("download");
    await page.getByRole("link", { name: /^Download 20\d\d for Excel/ }).click();
    expect((await file).suggestedFilename()).toMatch(
      new RegExp(`^folioheron-${name}-taxes-\\d+\\.xlsx$`)
    );
  }
  await page.getByRole("button", { name: "Average cost" }).click();
  await expect(page.getByRole("heading", { name: "Tax report at average cost" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Average cost" })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
  await page.getByRole("button", { name: "First bought, first sold" }).click();
  await expect(page.getByRole("heading", { name: "US tax report" })).toBeVisible();

  await page.goto("/portfolio");
  await openTool(page, "Compare with Bitcoin");
  await expect(page.getByText(/You did \$[\d,.]+ (better|worse) than Bitcoin/)).toBeVisible();
  // While the new numbers are on their way, the old ones mustn't stand under the new name.
  let answerNow = () => {};
  const held = new Promise<void>((resolve) => (answerNow = resolve));
  await page.route("**/api/compare?with=sp500", async (route) => {
    await held;
    await route.continue();
  });
  await page.getByRole("button", { name: "S&P 500" }).click();
  await expect(page.getByText(/^You did/)).toHaveCount(0);
  answerNow();
  await expect(page.getByText(/You did .+ the S&P 500/)).toBeVisible();
  const coins = page.getByRole("region", { name: "Coin by coin" }).getByRole("listitem");
  await expect(coins.filter({ hasText: "Solana" })).toHaveCount(1);
  await expectNoSidewaysScroll(page);
  await shot(page, "bitcoin", project.name);
});

test("a visitor fills in what a wallet bought in the past", async ({ page }, { project }) => {
  // The demo's wallet is made up, so this one and its past are too.
  const wallet = {
    id: "w",
    address: "0x00000000000000000000000000000000000000aa",
    label: "Ledger",
    isPrimary: false,
    portfolios: [{ id: "p", name: "Mine", isSynced: true }],
    hasHistory: true,
    tokenCount: 1,
    valueUsd: 80,
  };
  await page.route("**/api/wallets", (route) => route.fulfill({ json: { data: [wallet] } }));
  const link = "0x514910771af9ca656af840dff83e8264ecf986ca";
  const buy = { kind: "BUY", day: "2025-03-14", symbol: "LINK", contract: link };
  await page.route("**/api/wallets/*/history", (route) =>
    route.fulfill({
      json: {
        data: {
          trades: [{ ...buy, amount: 10, usd: 130 }],
          received: [{ ...buy, symbol: "ETH", contract: "native", amount: 3, usd: null }],
          moves: [{ ...buy, day: "2025-04-01", amount: 4, from: "Ledger", to: "Phone wallet" }],
          left: [],
          since: null,
          unread: [],
        },
      },
    })
  );
  await page.goto("/");
  await openDemo(page);
  await page.goto("/wallets");
  await page.getByRole("button", { name: "Find purchases" }).click();
  const form = page.getByRole("dialog");
  await form.getByRole("button", { name: "Read its history" }).click();
  await expect(form.getByRole("button", { name: "Add 1 purchase" })).toBeEnabled();
  await form.getByRole("button", { name: "Write down 1 move" }).click();
  await expect(form.getByText("Done. 1 move is now under Purchases and sales.")).toBeVisible();
  await form.getByRole("checkbox", { name: /Also count coins that were sent here/ }).check();
  await expect(form.getByRole("button", { name: "Add 2 purchases" })).toBeEnabled();
  await expectNoSidewaysScroll(page);
  await shot(page, "wallet-history", project.name);
  await form.getByRole("button", { name: "Add 2 purchases" }).click();
  await expect(form).toHaveCount(0);
  await page.getByRole("button", { name: "Undo adding 2" }).click();
  await expect(page.getByRole("button", { name: "Undo adding 2" })).toHaveCount(0);
});

test("a Bitcoin wallet can be followed by its address", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/wallets");
  const address = page.getByLabel("Address or ENS name");
  await address.fill("bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t5");
  await page.getByRole("button", { name: "Add wallet" }).click();
  await expect(page.getByText("Enter an Ethereum, Bitcoin or Solana address")).toBeVisible();
  await address.fill("bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4");
  await page.getByLabel("Name (optional)").fill("Savings in BTC");
  await page.getByRole("button", { name: "Add wallet" }).click();
  const card = page.getByRole("listitem").filter({ hasText: "Savings in BTC" });
  await expect(card.getByText("Bitcoin", { exact: true })).toBeVisible();
  await expect(card).toContainText("$12,525.00");
  await expect(card).toContainText("1 token");
  await expectNoSidewaysScroll(page);
  await shot(page, "bitcoin-wallet", project.name);
});

test("a wallet shows what it holds on other networks", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/wallets");
  await page.getByLabel("Address or ENS name").fill("0x6666666666666666666666666666666666666666");
  await page.getByLabel("Name (optional)").fill("Two places");
  await page.getByRole("button", { name: "Add wallet" }).click();
  await expect(page.getByText("Two places").first()).toBeVisible();
  await page.goto("/portfolio");
  // One line for all ETH, which opens to show where it is.
  const row = page.getByRole("row", { name: /Ethereum/ });
  await expect(row).toHaveCount(1);
  await row.getByRole("button", { name: /Ethereum is in \d places/ }).click();
  await expect(page).toHaveURL(/\/portfolio$/);
  const places = page.getByRole("list", { name: "Where your Ethereum is" });
  await expect(places.getByText("Two places on Base")).toBeVisible();
  await expect(places.getByText("3 ETH")).toBeVisible();
  // What is lent out and what is owed can be told apart from the rest.
  await expect(page.getByRole("row", { name: /USD Coin/ })).toContainText(
    "Partly lent out on Aave"
  );
  const owed = page.getByRole("row", { name: /Borrowed on Aave/ });
  await expect(owed).toContainText("-$400.00");
  await expect(page.getByText("$1,000.00 is lent out")).toBeVisible();
  await expect(page.getByText("The $400.00 you borrowed is already taken off.")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "networks", project.name);
});

test("a visitor writes down that coins were moved", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio/history");
  await page.getByRole("button", { name: "Write down a move" }).click();
  const form = page.getByRole("dialog", { name: "Write down a move" });
  await form.getByLabel("Which coin?").selectOption({ label: "Ethereum (ETH)" });
  await form.getByLabel("How much?").fill("0.5");
  await form.getByLabel("On which day?").fill("2026-03-14");
  await form.getByLabel("Where was it?").fill("Coinbase");
  await form.getByLabel("Where did it go?").fill("coinbase");
  await form.getByRole("button", { name: "Save move" }).click();
  await expect(form.getByText("Those are the same place")).toBeVisible();
  await form.getByLabel("Where did it go?").fill("Ledger");
  await shot(page, "move-form", project.name);
  await form.getByRole("button", { name: "Save move" }).click();
  await expect(form).toHaveCount(0);
  await expect(page.getByText(/From Coinbase to Ledger on/)).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "moves", project.name);
  await page.getByRole("button", { name: "Remove the move of 0.5 ETH" }).click();
  await expect(page.getByText(/From Coinbase to Ledger on/)).toHaveCount(0);
});

test("a visitor gets a summary of their week", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/alerts");
  const toggle = page.getByRole("switch", { name: "Weekly summary" });
  await expect(toggle).toBeEnabled();
  await expect(toggle).not.toBeChecked();
  await toggle.click();
  await expect(toggle).toBeChecked();
  await page.getByRole("button", { name: "Send me one now" }).click();
  await expect(page.getByText(/^Your week: up \d/)).toBeVisible();
  await expect(page.getByText(/more than a week ago\. Up most: /)).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "weekly-summary", project.name);
  await toggle.click();
  await expect(toggle).not.toBeChecked();
});

test("a visitor lets their coins be checked", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio");
  await openTool(page, "Portfolio checkup");
  await expect(page.getByRole("heading", { name: "Portfolio checkup" })).toBeVisible();
  // Every coin here doubled on the same day.
  await expect(page.getByText(/^These usually rise and fall together: /)).toBeVisible();
  await expect(page.getByText(/worth a look\.$/)).toBeVisible();
  await expect(page.getByText("How this is worked out")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "checkup", project.name);
});

test("a visitor says how much of each coin they want", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio");
  await openTool(page, "Target mix");
  await page.getByRole("button", { name: "Start from what I have now" }).click();
  await expect(page.getByText("Together 100%.")).toBeVisible();
  const ether = page.getByLabel("Wanted share of Ethereum in percent");
  await ether.fill("150");
  await expect(page.getByText("Enter percentages from 0 to 100.")).toBeVisible();
  await ether.fill("0");
  await expect(page.getByText(/^Together [\d.]+%\. The other [\d.]+% is free\.$/)).toBeVisible();
  const row = page.getByRole("listitem").filter({ has: ether });
  await expect(row).toContainText(/Sell \$[\d,.]+ to get there/);
  await page.getByRole("button", { name: "Save target mix" }).click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  await expect(page.getByText(/Ethereum.* points or more away/)).toBeVisible();
  const tell = page.getByRole("switch", { name: "Tell me when a coin drifts" });
  await expect(tell).toBeEnabled();
  await expect(tell).not.toBeChecked();
  await tell.click();
  await expect(tell).toBeChecked();
  await expectNoSidewaysScroll(page);
  await shot(page, "targets", project.name);
  await page.reload();
  await expect(ether).toHaveValue("0");
  await expect(tell).toBeChecked();
});

test("a MetaMask user signs in and sees their tokens", async ({ page }, { project }) => {
  await installWallet(page);
  await page.goto("/");
  await page.getByRole("main").getByRole("button", { name: "Start my portfolio" }).click();
  await shot(page, "connect", project.name);
  await page.getByRole("button", { name: /MetaMask/ }).click();

  await expect(page.getByText("My portfolio is empty")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "start", project.name);
  await page.getByRole("button", { name: "Sync my wallet" }).click();

  // 1.25 ETH at $1,600, 12,000 ENJ at $0.015 and 40 LINK at $8.
  await expect(page.getByText("$2,500.00").first()).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: "Enjin Coin" })).toBeVisible();
  // One reading so far, and a chart needs two.
  await expect(page.getByText(/^No history yet/)).toBeVisible();
  await shot(page, "first-day", project.name);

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

  await page.goto("/portfolio");
  await page.getByRole("button", { name: "New portfolio" }).click();
  await page.getByLabel("Portfolio name").fill("Someday");
  await page.getByRole("button", { name: "Create" }).click();
  await expect(page.getByText("Someday, with amounts you typed in")).toBeVisible();
  const finder = page.getByLabel("Find a token to add");
  await finder.fill("0x9999999999999999999999999999999999999999");
  await expect(page.getByText(/^Not Chainlink\. This is a different token/)).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "look-alike", project.name);
  await finder.fill("eth");
  await expect(page.getByRole("button", { name: /^Ethereum ETH/ })).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "search", project.name);
  await finder.fill("chainlink");
  await page.getByRole("button", { name: /Chainlink/ }).click();
  await page.getByLabel("Amount of LINK").fill("100");
  await page.getByRole("button", { name: "Add token", exact: true }).click();
  await expect(page.getByRole("row", { name: /Chainlink/ })).toContainText("$800.00");
  await choosePortfolio(page, "My portfolio");
  await expect(page.getByRole("row", { name: /Chainlink/ })).toContainText("$320.00");
  await choosePortfolio(page, "Someday");
  await page.getByRole("button", { name: "Delete portfolio" }).click();
  await shot(page, "delete", project.name);
  await page.getByRole("button", { name: "Delete Someday" }).click();
  await expect(page.getByText("My portfolio, synced with 1 wallet")).toBeVisible();

  await page.goto("/alerts");
  await page.getByRole("button", { name: "New alert" }).click();
  await page.getByRole("button", { name: /^Chainlink/ }).click();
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
  await expect(page.getByText("Sign in to see this page")).toBeVisible();
});

test("a visitor can try the coin sound and turn it off", async ({ page }, { project }) => {
  const isPhone = project.name === "phone";
  await listenIn(page);
  await page.goto("/");
  await openDemo(page);
  await page.getByRole("button", { name: "a lot" }).click();
  const news = page.getByRole("status", { name: "Coins that arrived" });
  await expect(news).toContainText("+0.25 ETH");
  await expect(news).toContainText("in Demo wallet");
  await expect(news).not.toContainText("Sample");
  await expect.poll(() => felt(page)).toEqual({ sounds: 1, vibrations: isPhone ? 1 : 0 });
  expect(await lastSound(page)).toBe("many");
  await page.waitForTimeout(1500);
  await expectNoSidewaysScroll(page);
  await shot(page, "arrival", project.name);
  await news.getByRole("button", { name: "Close this message" }).click();
  await expect(news).toHaveText("");
  await page.getByRole("button", { name: "a few coins", exact: true }).click();
  await expect(news).toContainText("+10 UNI");
  await expect.poll(() => felt(page)).toEqual({ sounds: 2, vibrations: isPhone ? 2 : 0 });
  expect(await lastSound(page)).toBe("few");
  // They are really in the demo wallet now, next to the ones in the other wallet.
  await page.getByRole("link", { name: "Portfolio", exact: true }).click();
  const uniswap = page.getByRole("row", { name: /Uniswap/ });
  await expect(uniswap).toHaveCount(1);
  await expect(uniswap.getByRole("button", { name: /is in 2 places/ })).toBeVisible();

  await page.getByRole("link", { name: "Settings" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Settings");
  await expectNoSidewaysScroll(page);
  await shot(page, "settings", project.name);
  const vibration = page.getByRole("switch", { name: "Vibration" });
  // A computer has nothing that vibrates, so there is no switch that would do nothing.
  await expect(vibration).toHaveCount(isPhone ? 1 : 0);
  await page.getByRole("switch", { name: "Coin sound" }).click();
  await page.getByRole("button", { name: "Try a lot" }).click();
  await expect(news).toContainText("Sample");
  await page.waitForTimeout(500);
  expect(await felt(page)).toEqual({ sounds: 2, vibrations: isPhone ? 3 : 0 });
  if (isPhone) await vibration.click();

  // The choice is still there after a reload.
  await page.reload();
  await page.getByRole("button", { name: "Try a few coins" }).click();
  await expect(news).toContainText("+0.025 ETH");
  await page.waitForTimeout(500);
  expect(await felt(page)).toEqual({ sounds: 0, vibrations: 0 });
});

test("a change shows up in another tab right away", async ({ page, context }) => {
  await installWallet(page);
  await page.goto("/");
  await page.getByRole("main").getByRole("button", { name: "Start my portfolio" }).click();
  await page.getByRole("button", { name: /MetaMask/ }).click();
  await page.getByRole("button", { name: "Sync my wallet" }).click();
  await expect(page.getByText("$2,500.00").first()).toBeVisible();
  await page.goto("/alerts");
  const other = await context.newPage();
  const connected = other.waitForResponse((r) => r.url().includes("/sse?"));
  await other.goto("/alerts");
  await connected;
  const toggle = (tab: Page) => tab.getByRole("switch", { name: "Weekly summary" });
  await expect(toggle(other)).toBeEnabled();
  await expect(toggle(other)).not.toBeChecked();
  // From the other tab, which stays in front, only an answer to an event can change this.
  await toggle(page).click();
  await expect(toggle(other)).toBeChecked({ timeout: 5000 });
  await page.getByRole("button", { name: "Send me one now" }).click();
  await expect(other.getByText(/^Your week: up \d/)).toBeVisible({ timeout: 8000 });
});

test("a page that was left open hardly asks for anything", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio");
  await page.getByRole("heading", { level: 1 }).click();
  await page.waitForTimeout(2000);
  const asked: string[] = [];
  page.on("request", (r) => {
    const { pathname } = new URL(r.url());
    if (pathname.startsWith("/api/")) asked.push(pathname);
  });
  const looks = () => asked.filter((path) => path === "/api/arrivals").length;
  const pass = async (minutes: number) => {
    for (let i = 0; i < minutes; i++) {
      await page.clock.runFor(60_000);
      await page.waitForTimeout(100);
    }
  };
  await pass(5);
  expect(looks()).toBeGreaterThanOrEqual(4);
  expect(looks()).toBeLessThanOrEqual(6);

  await pass(8);
  asked.length = 0;
  await pass(40);
  expect(looks()).toBeGreaterThanOrEqual(3);
  expect(asked.length).toBeLessThanOrEqual(5);

  asked.length = 0;
  await page.mouse.move(200, 200);
  await expect.poll(looks).toBe(1);
  await expect.poll(() => new Set(asked).size).toBeGreaterThan(1);
});

test("coins that arrive are heard once, in whichever tab", async ({ page, context }, {
  project,
}) => {
  test.setTimeout(120_000);
  const address = await installWallet(page);
  await listenIn(page);
  await page.goto("/");
  await page.getByRole("main").getByRole("button", { name: "Start my portfolio" }).click();
  await page.getByRole("button", { name: /MetaMask/ }).click();
  await page.getByRole("button", { name: "Sync my wallet" }).click();
  await expect(page.getByText("$2,500.00").first()).toBeVisible();

  const other = await context.newPage();
  await listenIn(other);
  await other.goto("/portfolio");
  await other.getByRole("heading", { level: 1 }).click();
  await page.waitForTimeout(3000);
  // Everything found by the first sync was there already.
  expect((await felt(page)).sounds + (await felt(other)).sounds).toBe(0);

  await context.request.post(`http://127.0.0.1:${process.env.GIFT_PORT || 3199}/${address}`, {
    data: "0.5",
  });
  const news = (tab: Page) => tab.getByRole("status", { name: "Coins that arrived" });
  await expect(news(page)).toContainText("+0.5 ETH", { timeout: 80_000 });
  await expect(news(page)).toContainText("Worth $800.00");
  await expect(news(page)).not.toContainText("Sample");
  await shot(page, "arrival-real", project.name);
  await expect(news(other)).toContainText("+0.5 ETH");
  await page.waitForTimeout(2500);
  const [here, there] = [await felt(page), await felt(other)];
  expect(here.sounds + there.sounds).toBe(1);
  expect([await lastSound(page), await lastSound(other)].sort()).toEqual(["many", "none"]);
  expect(here.vibrations + there.vibrations).toBe(project.name === "phone" ? 1 : 0);
  // The totals on the page follow by themselves.
  await expect(page.getByText("$3,300.00").first()).toBeVisible();
});

test("trouble is said in words, with a way on", async ({ page }, { project }) => {
  await page.goto("/no-such-page");
  await expect(page.getByRole("heading", { name: "This page doesn't exist" })).toBeVisible();
  await shot(page, "not-found", project.name);
  await page.getByRole("link", { name: "Go to Folioheron" }).click();
  await openDemo(page);

  await page.route("**/api/dashboard/**", (route) =>
    route.fulfill({ status: 500, json: { error: "Prices can't be read right now" } })
  );
  await page.goto("/portfolio");
  await expect(page.getByRole("alert").filter({ hasText: "Prices can't" }).first()).toBeVisible({
    timeout: 15_000,
  });
  await expectNoSidewaysScroll(page);
  await shot(page, "trouble", project.name);
});

test("declining in the wallet asks once and says what happened", async ({ page }) => {
  await installWallet(page, { declines: true });
  await page.goto("/");
  await page.getByRole("main").getByRole("button", { name: "Start my portfolio" }).click();
  await page.getByRole("button", { name: /MetaMask/ }).click();
  await expect(page.getByText("You declined the request in your wallet.")).toBeVisible();
  await expect(page.getByRole("button", { name: /MetaMask/ })).toBeEnabled();
});

test("a first-time visitor is shown around", async ({ page }, { project }) => {
  await page.goto("/");
  await page.getByRole("main").getByRole("link", { name: "Help", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Help" })).toBeVisible();
  await expect(page.getByText("An app that keeps your coins")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "help", project.name);
  await openDemo(page, { tour: true });

  // The help page explains enough by itself. The tour is offered on the pages it is about.
  await expect(page.getByRole("heading", { name: "Welcome to the demo" })).toHaveCount(0);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Welcome to the demo" })).toBeVisible();
  await expect(page.locator(".recharts-area-curve")).toBeVisible();
  await shot(page, "tour-welcome", project.name);
  await page.getByRole("button", { name: "Show me around" }).click();
  const pages = [
    [/^Portfolio/, "/portfolio"],
    [/^Market/, "/market"],
    [/^Alerts/, "/alerts"],
    [/^Wallets/, "/wallets"],
    [/^Tools/, "/tools"],
  ] as const;
  for (const [i, [title, path]] of pages.entries()) {
    const card = page.getByRole("region", { name: title }).filter({ hasText: "Step" });
    await expect(card).toContainText(`Step ${i + 1} of ${pages.length}`);
    await expect(card.getByRole("heading")).toBeFocused();
    // The test server answers six requests at a time, so a page can wait behind the market's logos.
    await expect(page).toHaveURL(path, { timeout: 15_000 });
    await expectNoSidewaysScroll(page);
    if (i === 1) {
      await shot(page, "tour", project.name);
      await card.getByRole("button", { name: "Back" }).click();
      await expect(page).toHaveURL("/portfolio");
      const first = page.getByRole("region", { name: /^Portfolio/ });
      await first.getByRole("button", { name: "Next" }).click();
      await expect(page).toHaveURL("/market");
    }
    // The market page has a Next of its own, for its list.
    if (i < pages.length - 1) await card.getByRole("button", { name: "Next" }).click();
  }
  await page.getByRole("button", { name: "Finish" }).click();
  await expect(page.getByText(/^Step \d of/)).toHaveCount(0);

  // Once is enough, but it can be taken again.
  await page.goto("/");
  await expect(page.getByText("Total value")).toBeVisible();
  await expect(page.getByRole("button", { name: "Show me around" })).toHaveCount(0);
  await page.goto("/help");
  await page.getByRole("button", { name: "Show me around" }).click();
  await expect(page.getByText("Step 1 of 5")).toBeVisible();
});

test("keeps a demo with an email address", async ({ page }, { project }) => {
  const email = `keep-${project.name}-${Date.now()}@example.com`;
  await page.goto("/");
  await openDemo(page);
  await expect(page.getByText("This demo is yours for 7 more days.")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "demo-week", project.name);
  // Something of their own, next to the samples
  await page.goto("/market");
  await page.getByLabel("Search coins").fill("kaspa");
  const saved = page.waitForResponse((r) => r.request().method() !== "GET");
  await page.getByRole("button", { name: "Watch Kaspa" }).click();
  await saved;

  await page.getByRole("button", { name: "Leave demo" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Keep my portfolio" }).click();
  const dialog = page.getByRole("dialog", { name: "Keep your portfolio" });
  await dialog.getByLabel("Your email address").fill(email);
  await expectNoSidewaysScroll(page);
  await shot(page, "keep-demo", project.name);
  await dialog.getByRole("button", { name: "Email me a code" }).click();
  await expect(dialog.getByText(`We sent a code to ${email}`)).toBeVisible();
  const port = process.env.GIFT_PORT || 3199;
  const sent = await page.request.get(
    `http://127.0.0.1:${port}/emails/${encodeURIComponent(email)}`
  );
  await dialog.getByLabel("The 6 digits").fill((await sent.json()).text.slice(0, 6));
  await dialog.getByRole("button", { name: "Add it" }).click();
  await expect(dialog.getByText(/^Done\. This is your own account now/)).toBeVisible();
  await shot(page, "kept-demo", project.name);
  await dialog.getByRole("button", { name: "Show my portfolio" }).click();

  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { name: "Sync with a wallet" })).toBeVisible();
  await expect(page.getByText("You're using a demo wallet")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Getting started" })).toContainText("1 of 4 done");
  await page.goto("/settings");
  const ways = page.locator("section", { hasText: "How you sign in" });
  await expect(ways.getByText(email)).toBeVisible();
});

test("signs in with a code from an email", async ({ page }, { project }) => {
  const email = `${project.name}-${Date.now()}@example.com`;
  await page.goto("/portfolio");
  await page.getByRole("main").getByRole("button", { name: "Sign in", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Sign in" });
  await dialog.getByLabel("Your email address").fill(email);
  const news = dialog.getByRole("checkbox", { name: "Send me news from Folioheron." });
  await expect(news).not.toBeChecked();
  await news.check();
  await expectNoSidewaysScroll(page);
  await shot(page, "sign-in", project.name);
  await dialog.getByRole("button", { name: "Email me a code" }).click();
  await expect(dialog.getByText(`We sent a code to ${email}`)).toBeVisible();

  const port = process.env.GIFT_PORT || 3199;
  const sent = await page.request.get(
    `http://127.0.0.1:${port}/emails/${encodeURIComponent(email)}`
  );
  const code: string = (await sent.json()).text.slice(0, 6);
  const digits = dialog.getByLabel("The 6 digits");
  await expect(digits).toBeFocused();
  await digits.fill(code === "000000" ? "111111" : "000000");
  await dialog.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(dialog.getByRole("alert")).toHaveText("That code isn't right. Try again.");
  await shot(page, "sign-in-code", project.name);
  await digits.fill(code);
  await dialog.getByRole("button", { name: "Sign in", exact: true }).click();

  // No wallet, so nothing on these pages may lean on one.
  await expect(dialog).toHaveCount(0);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Sync with a wallet" })).toBeVisible();
  const guide = page.getByRole("region", { name: "Getting started" });
  await expect(guide).toContainText("0 of 4 done");
  await shot(page, "home-email", project.name);
  await guide.getByRole("link", { name: /Follow something/ }).click();
  await page.getByLabel("Search coins").fill("kaspa");
  const saved = page.waitForResponse((r) => r.request().method() !== "GET");
  await page.getByRole("button", { name: "Watch Kaspa" }).click();
  await saved;
  await page.goto("/");
  await expect(guide).toContainText("1 of 4 done");
  await expect(guide.getByRole("link", { name: /Follow something \(Done\)/ })).toBeVisible();
  await guide.getByRole("button", { name: "Hide this" }).click();
  await expect(guide).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Sync with a wallet" })).toBeVisible();
  await expect(guide).toHaveCount(0);
  for (const path of ["wallets", "settings", "alerts", "dashboard", "help"]) {
    await page.goto(`/${path}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText("Something went wrong")).toHaveCount(0);
    await expectNoSidewaysScroll(page);
  }

  // A wallet can come later, and there has to be one way in left.
  await page.goto("/settings");
  const ways = page.locator("section", { hasText: "How you sign in" });
  await expect(ways.getByText(email)).toBeVisible();
  await expect(ways.getByRole("button", { name: /^Remove/ })).toHaveCount(0);
  const wantsNews = ways.getByRole("switch", { name: "News from Folioheron" });
  await expect(wantsNews).toBeChecked();
  await shot(page, "ways-in", project.name);
  const byEmail = page.getByRole("switch", { name: "Alerts by email" });
  await expect(byEmail).not.toBeChecked();
  await byEmail.click();
  await expect(byEmail).toBeChecked();
  await expect(page.getByText(`They go to ${email}.`)).toBeVisible();
  await page.goto("/alerts");
  await expect(byEmail).toBeChecked();
  await expectNoSidewaysScroll(page);
  await shot(page, "alerts-email", project.name);
  await page.goto("/settings");

  // The link that is in every newsletter.
  const { user } = await (await page.request.get("/api/auth/session")).json();
  const signature = createHmac("sha256", "only-for-tests-only-for-tests-only")
    .update(`stop-news\0${user.id}`)
    .digest("base64url");
  await page.goto(`/unsubscribe?u=${user.id}.${signature}`);
  await expect(page.getByText("You won't get any more news from us.")).toBeVisible();
  await shot(page, "unsubscribe", project.name);
  await page.getByRole("main").getByRole("link", { name: "Settings" }).click();
  await expect(wantsNews).not.toBeChecked();
  await ways.getByRole("button", { name: "Connect a wallet" }).click();
  const connect = page.getByRole("dialog", { name: "Connect a wallet" });
  await expect(connect.getByRole("button", { name: /^MetaMask/ })).toBeVisible();
  await expect(connect.getByLabel("Your email address")).toHaveCount(0);
  await expectNoSidewaysScroll(page);
  await page.keyboard.press("Escape");

  await installWallet(page, { key: generatePrivateKey() });
  await page.reload();
  await ways.getByRole("button", { name: "Connect a wallet" }).click();
  await connect.getByRole("button", { name: /^MetaMask/ }).click();
  await expect(connect).toHaveCount(0);
  await expect(ways.getByRole("button", { name: "Remove: Wallet" })).toBeVisible();
  await shot(page, "ways-in-both", project.name);
  await ways.getByRole("button", { name: "Remove: Email address" }).click();
  await ways.getByRole("button", { name: "Yes, remove it" }).click();
  await expect(ways.getByText(email)).toHaveCount(0);
  await expect(ways.getByRole("button", { name: /^Remove/ })).toHaveCount(0);
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Sync my wallet" })).toBeVisible();
});

test("joins the account of an email address to the one of a wallet", async ({ page }, info) => {
  const { project } = info;
  const email = `join-${project.name}-${Date.now()}@example.com`;
  // Only so many codes go out to one visitor, and all of these tests are one.
  await page.route("**/api/auth/email", (route) =>
    route.continue({
      headers: {
        ...route.request().headers(),
        "x-forwarded-for": project.name === "phone" ? "203.0.113.71" : "203.0.113.72",
      },
    })
  );
  const port = process.env.GIFT_PORT || 3199;
  const typeCode = async (dialog: Locator) => {
    await dialog.getByLabel("Your email address").fill(email);
    await dialog.getByRole("button", { name: "Email me a code" }).click();
    await expect(dialog.getByText(`We sent a code to ${email}`)).toBeVisible();
    const sent = await page.request.get(
      `http://127.0.0.1:${port}/emails/${encodeURIComponent(email)}`
    );
    await dialog.getByLabel("The 6 digits").fill((await sent.json()).text.slice(0, 6));
  };

  await installWallet(page);
  await page.goto("/market");
  await page.getByRole("button", { name: "Sign in", exact: true }).first().click();
  const dialog = page.getByRole("dialog", { name: "Sign in", exact: true });
  await typeCode(dialog);
  await dialog.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await page.getByLabel("Search coins").fill("kaspa");
  const saved = page.waitForResponse((r) => r.request().method() !== "GET");
  await page.getByRole("button", { name: "Watch Kaspa" }).click();
  await saved;
  await page.getByRole("button", { name: "Sign out" }).click();

  await page.getByRole("button", { name: "Sign in", exact: true }).first().click();
  await dialog.getByRole("button", { name: /^MetaMask/ }).click();
  await expect(dialog).toHaveCount(0);
  await page.goto("/settings");
  const ways = page.locator("section", { hasText: "How you sign in" });
  await ways.getByRole("button", { name: "Add an email address" }).click();
  const adding = page.getByRole("dialog", { name: "Add an email address" });
  await typeCode(adding);
  await adding.getByRole("button", { name: "Add it" }).click();
  const joining = page.getByRole("dialog", { name: "You have two accounts" });
  await expect(joining).toContainText("That email address already opens another account.");
  await expectNoSidewaysScroll(page);
  await shot(page, "join-accounts", project.name);
  await joining.getByRole("button", { name: "Join my accounts" }).click();
  await expect(joining.getByText("Done. Your two accounts are one now.")).toBeVisible();
  await joining.getByRole("button", { name: "Close" }).last().click();
  await expect(joining).toHaveCount(0);
  await expect(ways.getByText(email)).toBeVisible();
  await expect(ways.getByRole("button", { name: "Remove: Wallet" })).toBeVisible();

  // What was watched in the other account is here now.
  await page.goto("/market");
  await page.getByLabel("Search coins").fill("kaspa");
  await expect(page.getByRole("button", { name: /Kaspa/, pressed: true })).toBeVisible();
});

test("shows where to get a wallet when there is none", async ({ page }, { project }) => {
  await page.goto("/portfolio");
  await page.getByRole("main").getByRole("button", { name: "Sign in", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Sign in", exact: true });
  await dialog.getByRole("button", { name: /^MetaMask/ }).click();
  await expect(dialog.getByRole("alert")).toHaveText("There's no wallet in this browser yet.");
  const get = dialog.getByRole("link", { name: /^(Get|Install) MetaMask$/ });
  await expect(get).toHaveAttribute("href", "https://metamask.io/download");
  await shot(page, "no-wallet", project.name);
  if (project.name === "phone") {
    await expect(dialog.getByRole("link", { name: "Open in MetaMask" })).toHaveAttribute(
      "href",
      `https://metamask.app.link/dapp/${new URL(page.url()).host}/portfolio`
    );
  } else {
    await dialog.getByRole("button", { name: "Reload page" }).click();
    await expect(dialog).toBeHidden();
  }
  await expectNoSidewaysScroll(page);
});

test("everything can be reached from the keyboard", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();

  const connect = page.getByRole("main").getByRole("button", { name: "Start my portfolio" });
  await connect.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Sign in", exact: true });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(connect).toBeFocused();

  await page.getByRole("button", { name: "Try the demo" }).focus();
  await page.keyboard.press("Enter");
  const sign = page.getByRole("button", { name: "Open the demo" });
  await expect(sign).toBeEnabled();
  await sign.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("You're using a demo wallet")).toBeVisible();
  await page.getByRole("link", { name: "Portfolio", exact: true }).focus();
  await page.keyboard.press("Enter");
  // The front page is the portfolio too, so the heading alone doesn't say the page has changed.
  await expect(page).toHaveURL("/portfolio");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Portfolio");
  await page.getByRole("button", { name: "One week" }).focus();
  await page.keyboard.press("Space");
  await expect(page.getByRole("button", { name: "One week" })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
});

test("a script that isn't Folioheron's own doesn't run", async ({ page }) => {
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

test("a visitor sends feedback, and only the owner reads it", async ({ page, browser }, {
  project,
}) => {
  const words = `The chart is great. Could it show yearly totals? (${project.name})`;
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio");
  await page.getByRole("button", { name: "Give feedback" }).click();
  const form = page.getByRole("dialog", { name: "Your feedback" });
  await form.getByText("Good", { exact: true }).click();
  await expect(form.getByRole("radio", { name: "Good", exact: true })).toBeChecked();
  await form.getByLabel("What should be better, or stay?").fill(words);
  await expectNoSidewaysScroll(page);
  await shot(page, "feedback-form", project.name);
  await form.getByRole("button", { name: "Send feedback" }).click();
  await expect(form.getByText(/^Thank you/)).toBeVisible();
  await form.getByRole("button", { name: "Back to the demo" }).click();
  await expect(form).toHaveCount(0);

  await page.goto("/feedback");
  await expect(page.getByText("Only the owner of this Folioheron can read feedback.")).toBeVisible({
    timeout: 15_000,
  });
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "When coins arrive" })).toBeVisible();
  await expect(page.getByText("Feedback from the demo")).toHaveCount(0);

  const { viewport, userAgent, isMobile, hasTouch, deviceScaleFactor, baseURL } = project.use;
  const context = await browser.newContext({
    viewport,
    userAgent,
    isMobile,
    hasTouch,
    deviceScaleFactor,
    baseURL,
  });
  const owner = await context.newPage();
  await installWallet(owner, { key: OWNER_KEY });
  // As from a link that was shared. Where it was posted is counted, and then left out of the address.
  await owner.goto("/?via=whatsapp");
  await expect(owner).toHaveURL(/\/$/);
  await owner.getByRole("main").getByRole("button", { name: "Start my portfolio" }).click();
  await owner.getByRole("button", { name: /MetaMask/ }).click();
  await expect(owner.getByRole("button", { name: "Sign out" })).toBeVisible();
  await owner.goto("/settings");
  await expect(owner.getByText("Feedback from the demo")).toBeVisible();
  await shot(owner, "settings-owner", project.name);
  await owner.getByRole("link", { name: "Look", exact: true }).click();
  await expect(owner.getByText("The regular check of prices and alerts")).toBeVisible();
  await expectNoSidewaysScroll(owner);
  await shot(owner, "problems", project.name);
  await owner.goto("/settings");
  await owner.getByRole("link", { name: "Read", exact: true }).click();
  const item = owner.getByRole("listitem").filter({ hasText: words });
  await expect(item).toContainText(
    `Portfolio, on a ${project.name === "phone" ? "phone" : "computer"}`
  );
  await expectNoSidewaysScroll(owner);
  await shot(owner, "feedback", project.name);
  await owner.goto("/settings");
  await owner.getByRole("link", { name: "Show", exact: true }).click();
  // This test came to the front page itself, before it signed in.
  await expect(owner.getByRole("row", { name: /^Home/ })).toBeVisible();
  await expect(owner.getByRole("row", { name: /^WhatsApp/ })).toBeVisible();
  await owner.getByText("Show as a table").click();
  await expectNoSidewaysScroll(owner);
  await shot(owner, "visitors", project.name);
  await owner.goto("/settings");
  await owner.getByRole("link", { name: "Write", exact: true }).click();
  await expect(owner.getByText(/asked for news/)).toBeVisible();
  await owner.getByLabel("Subject").fill("What's new");
  await owner.getByLabel("What you want to say").fill("Hello.\n\nThere is something new.");
  await owner.getByRole("button", { name: "Send a test to me" }).click();
  await expect(owner.getByText(/Add your email address in Settings first/)).toBeVisible();
  await expectNoSidewaysScroll(owner);
  await shot(owner, "newsletter", project.name);
  await owner.goto("/feedback");
  owner.on("dialog", (dialog) => dialog.accept());
  await item.getByRole("button", { name: "Delete" }).click();
  await expect(item).toHaveCount(0);
  await context.close();
});

test("all of Folioheron can have larger text", async ({ page }, { project }) => {
  await page.goto("/help");
  const size = () => page.evaluate(() => parseFloat(getComputedStyle(document.body).fontSize));
  expect(await size()).toBe(16);
  await page.locator("label", { hasText: "Largest" }).click();
  expect(await size()).toBe(20);
  await expectNoSidewaysScroll(page);
  await shot(page, "largest-help", project.name);

  await page.goto("/");
  // It is there from the first moment, without a jump.
  expect(await size()).toBe(20);
  await expectNoSidewaysScroll(page);
  await openDemo(page);
  for (const path of ["", "dashboard", "portfolio", "market", "alerts", "wallets", "settings"]) {
    await page.goto(`/${path}`);
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
    await page.waitForLoadState("networkidle");
    await expectNoSidewaysScroll(page);
    await shot(page, `largest-${path || "home"}`, project.name);
  }
  await expect(page.getByRole("radio", { name: "Largest" })).toBeChecked();
  await page.locator("label", { hasText: "Normal" }).click();
  expect(await size()).toBe(16);
});

// In parts, as looking at every page takes longer than one test may.
const TRANSLATED = [
  ["", "dashboard", "portfolio", "portfolio/native", "portfolio/history", "portfolio/taxes"],
  ["portfolio/checkup", "portfolio/sell", "portfolio/losses", "portfolio/notes", "portfolio/year"],
  ["portfolio/targets", "portfolio/compare", "portfolio/plan", "portfolio/nfts", "portfolio/fees"],
  ["market", "market/compare", "alerts", "wallets", "settings", "help", "privacy"],
];
const LANGUAGES = {
  es: ["Spanish", es],
  pt: ["Portuguese", pt],
  fr: ["French", fr],
} as const;
for (const [code, [name, words]] of Object.entries(LANGUAGES)) {
  for (const paths of TRANSLATED) {
    test(`speaks ${name}: ${paths.map((p) => p || "home").join(", ")}`, async ({ page }, {
      project,
    }) => {
      await page.goto("/");
      await page.getByRole("combobox", { name: "Language" }).selectOption(code);
      await expect(page.locator("html")).toHaveAttribute("lang", code);
      await expectNoSidewaysScroll(page);
      await shot(page, `${code}-front`, project.name);
      /** Words that no text in these languages has, but nearly every English one does. An address
       * can have such letters between its digits. */
      const expectNoEnglish = async (where: string) => {
        const lines = (await page.locator("body").innerText()).split("\n");
        const english =
          /(?<![\p{L}\d])(the|and|your|you|with|this|of|is|are|to|in|for|now|ago|add|coins?)(?![\p{L}\d])/iu;
        // Made for the test, a name, or August.
        const known =
          /FRED|Sign in to Folioheron|Statements|Coin of the|Enjin Coin|USD Coin|The Sandbox|Ethereum is money|^English$|dans un coin\.|^ago\.?( de)? 20\d\d$/;
        // Every page is looked at, so that one run finds all of them.
        expect
          .soft(
            lines.filter((line) => english.test(line) && !known.test(line)),
            where
          )
          .toEqual([]);
      };
      await expectNoEnglish("front");
      await page.getByRole("button", { name: words["Try the demo"] }).click();
      await expectNoEnglish("demo window");
      await page.getByRole("button", { name: words["Open the demo"] }).click();
      await page.getByRole("button", { name: words["No, thanks"] }).click();
      for (const path of paths) {
        await page.goto(`/${path}`);
        await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
        await page.waitForLoadState("networkidle");
        await expectNoSidewaysScroll(page);
        await shot(page, `${code}-${path.replace("/", "-") || "home"}`, project.name);
        await expectNoEnglish(path || "home");
      }
      await page.goto("/settings");
      await page.getByRole("combobox", { name: words.Language }).selectOption("en");
      await expect(page.getByRole("heading", { name: "Settings", level: 1 })).toBeVisible();
    });
  }
}

test("a backup brings back what was deleted", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  const names = async () => {
    const res = await page.request.get("/api/portfolios");
    return ((await res.json()) as { data: Array<{ name: string }> }).data.map((p) => p.name);
  };
  const before = await names();
  await page.goto("/settings");
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download a backup" }).click();
  const path = await (await download).path();
  const { data } = await (await page.request.get("/api/portfolios")).json();
  expect((await page.request.delete(`/api/portfolios/${data[1].id}`)).ok()).toBe(true);
  expect(await names()).toHaveLength(before.length - 1);

  await page.getByRole("button", { name: "Restore a backup" }).click();
  const dialog = page.getByRole("dialog", { name: "Restore a backup" });
  await dialog.locator("input[type=file]").setInputFiles(path);
  await expect(dialog.getByText(before.join(", "))).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "restore", project.name);
  await dialog.getByRole("button", { name: "Replace what I have now" }).click();
  await expect(dialog.getByText("Your backup is back in Folioheron.")).toBeVisible();
  expect(await names()).toEqual(before);
});

test("someone can delete everything they have in Folioheron", async ({ page }, { project }) => {
  await page.goto("/privacy");
  await expect(page.getByRole("heading", { name: "What Folioheron never asks for" })).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "privacy", project.name);

  await page.goto("/");
  await openDemo(page);
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "Your data" })).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "settings", project.name);
  const ask = page.getByRole("button", { name: "Delete my account and all data" });
  const dialog = page.getByRole("dialog", { name: "Delete everything?" });
  await ask.click();
  await dialog.getByRole("button", { name: "Keep my account" }).click();
  await expect(dialog).toHaveCount(0);
  await ask.click();
  await shot(page, "delete-everything", project.name);
  await dialog.getByRole("button", { name: "Delete everything" }).click();
  await expect(page.getByRole("main").getByRole("button", { name: "Try the demo" })).toBeVisible();
  await expect(page).toHaveURL("/");
  expect((await page.request.get("/api/portfolios")).status()).toBe(401);
});

test("a notification can be swiped away", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/alerts");
  await page.getByRole("button", { name: "Check now" }).click();
  const link = page.getByRole("listitem").filter({ hasText: "Chainlink is above $7.40" });
  const enjin = page.getByRole("listitem").filter({ hasText: "Enjin Coin is above" });
  await expect(link).toBeVisible();
  await expect(page.getByText("2 new", { exact: true }).first()).toBeVisible();

  if (project.name === "phone") {
    await link.scrollIntoViewIfNeeded();
    const under = link.getByText("Delete", { exact: true });
    // Hardly moved: it goes back. A little further: Delete stays in view, and going back hides it.
    await swipe(page, link, -30);
    await expect.poll(async () => (await under.boundingBox())!.width).toBe(0);
    await swipe(page, link, -80);
    await expect.poll(async () => (await under.boundingBox())!.width).toBe(88);
    await expectNoSidewaysScroll(page);
    await page.screenshot({ path: "test-results/screenshots/phone-swipe.png" });
    await swipe(page, link, 50);
    await expect.poll(async () => (await under.boundingBox())!.width).toBe(0);
    // Most of the way deletes, and so does a press on Delete.
    await swipe(page, link, -230);
    await expect(link).toHaveCount(0);
    await enjin.scrollIntoViewIfNeeded();
    await swipe(page, enjin, -80);
    await expect
      .poll(async () => (await enjin.getByText("Delete", { exact: true }).boundingBox())!.width)
      .toBe(88);
    await enjin.getByText("Delete", { exact: true }).tap();
  } else {
    await link.getByRole("button", { name: /^Delete notification/ }).click();
    await expect(link).toHaveCount(0);
    await enjin.getByRole("button", { name: /^Delete notification/ }).focus();
    await page.keyboard.press("Enter");
  }
  await expect(enjin).toHaveCount(0);
  await expect(page.getByText("When an alert fires, it shows up here.")).toBeVisible();
  // They are gone for good, and the alerts they came from are still there.
  await page.reload();
  await expect(page.getByText("When an alert fires, it shows up here.")).toBeVisible();
  await expect(page.getByText("Chainlink goes above $7.40")).toBeVisible();
});

test("someone adds a whole Bitcoin wallet, after reading what that shows", async ({ page }, {
  project,
}) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/wallets");
  const field = page.getByLabel("Address or ENS name");
  await field.fill(`${"abandon ".repeat(11)}about`);
  await page.getByRole("button", { name: "Add wallet", exact: true }).click();
  await expect(page.getByText("Never paste it anywhere")).toBeVisible();
  await expect(field).toHaveValue("");

  await field.fill(
    "zpub6rFR7y4Q2AijBEqTUquhVz398htDFrtymD9xYYfG1m4wAcvPhXNfE3EfH1r1ADqtfSdVCToUG868RvUUkgDKf31mGDtKsAYz2oz2AGutZYs"
  );
  await page.getByRole("button", { name: "Add wallet", exact: true }).click();
  await expect(page.getByText("This key can't move or spend your coins.")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "whole-bitcoin-wallet", project.name);
  await page.getByRole("button", { name: "Add the whole wallet" }).click();
  await expect(page.getByText("The whole wallet, with all its addresses")).toBeVisible();
  await expect(page.locator("main")).not.toContainText("zpub6rFR7y4Q2AijBEqTU");
});

test("someone can pick light, dark or what their device is set to", async ({ page }, {
  project,
}) => {
  const ground = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const [DARK, LIGHT] = ["rgb(8, 15, 36)", "rgb(237, 242, 251)"];
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  expect(await ground()).toBe(DARK);
  await openDemo(page);
  await page.goto("/settings");
  // The circle itself is hidden, and what is around it is what people press.
  const pick = (name: string) =>
    page.getByRole("radio", { name, exact: true }).locator("..").click();
  await pick("Light");
  expect(await ground()).toBe(LIGHT);
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#f8faff");
  // The server sends it like that from now on, on every page.
  for (const path of ["", "dashboard", "portfolio", "market", "wallets", "settings"]) {
    await page.goto(`/${path}`);
    expect(await ground()).toBe(LIGHT);
    await page.waitForLoadState("networkidle");
    await shot(page, `light-${path || "home"}`, project.name);
  }
  await pick("Same as my device");
  expect(await ground()).toBe(LIGHT);
  await page.emulateMedia({ colorScheme: "dark" });
  expect(await ground()).toBe(DARK);
});

test("someone can set a goal and see how far along they are", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio");
  const card = page.locator("section", { has: page.getByRole("heading", { name: "Your goal" }) });
  await expect(card.getByText(/to go\. If prices stayed as they are/)).toBeVisible();
  await expect(card.getByRole("progressbar")).toHaveAttribute("aria-valuenow", /^7\d$/);
  await card.scrollIntoViewIfNeeded();
  await shot(page, "goal", project.name);
  await card.getByRole("button", { name: "Change" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel(/What should all your coins be worth/).fill("0");
  await dialog.getByRole("button", { name: "Save goal" }).click();
  await expect(dialog.getByText("Enter an amount of at least $1")).toBeVisible();
  await shot(page, "goal-form", project.name);
  await dialog.getByLabel(/What should all your coins be worth/).fill("1,000");
  await dialog.getByLabel(/By when/).fill("");
  await dialog.getByRole("button", { name: "Save goal" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(card.getByText("You made it.")).toBeVisible();
  await expect(card.getByText("100%")).toBeVisible();
  await card.getByRole("button", { name: "Change" }).click();
  await dialog.getByRole("button", { name: "Remove goal" }).click();
  await expect(card.getByRole("button", { name: "Set a goal" })).toBeVisible();
  await expectNoSidewaysScroll(page);
});

test("someone can see what buying regularly would have made", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/market/bitcoin");
  await page.getByRole("link", { name: "What if you had bought it regularly?" }).click();
  await page.getByRole("link", { name: "Get a reminder to buy" }).click();
  await expect(page.getByRole("heading", { name: "Buying regularly", level: 1 })).toBeVisible();
  const plan = page.getByLabel("The plan");
  await expect(plan.getByText("Bitcoin")).toBeVisible();
  // Three years of weeks. In the tests, prices were half of today's until two days ago.
  await expect(page.getByText("$7,850.00").first()).toBeVisible();
  await expect(page.getByText("157 times")).toBeVisible();
  await shot(page, "plan", project.name);
  await page.getByLabel("How often").selectOption("month");
  await page.getByLabel("For how long").selectOption("1");
  await page.getByLabel("Amount in US dollars").fill("100");
  await expect(page.getByText("13 times")).toBeVisible();
  await plan.getByRole("button", { name: /Change/ }).click();
  await page.getByRole("dialog").getByLabel("Find a coin").fill("chainlink");
  await page.getByRole("dialog").getByRole("button", { name: /LINK/ }).first().click();
  await expect(page.getByText(/from buying Chainlink regularly since/)).toBeVisible();

  await page.getByRole("button", { name: "Remind me" }).click();
  await expect(page.getByText("$100.00 of Chainlink, every month")).toBeVisible();
  await expect(page.getByText(/^Next on /)).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "plan-reminder", project.name);
  await page.getByRole("button", { name: "Stop the reminder for Chainlink" }).click();
  await expect(page.getByText("$100.00 of Chainlink, every month")).toHaveCount(0);
});

test("someone can plan at which prices to sell", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio");
  await openTool(page, "Selling plan");
  await expect(page.getByRole("heading", { name: "Selling plan", level: 1 })).toBeVisible();
  await page
    .getByRole("combobox", { name: "Coin", exact: true })
    .selectOption({ label: "Chainlink" });
  const price = page.getByLabel("Sell at, in US dollars");
  await price.fill("0.01");
  await expect(page.getByText(/^Choose a price above/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Add", exact: true })).toBeDisabled();
  await price.fill("5,000");
  await expect(page.getByText(/^That is .* LINK, for .* at that price\.$/)).toBeVisible();
  await page.getByRole("button", { name: "Add", exact: true }).click();
  const coin = page.getByRole("region", { name: "Chainlink" });
  await expect(coin.getByText("At $5,000.00")).toBeVisible();
  await price.fill("9000");
  await page.getByLabel("How much of it, in %").fill("80");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(coin.getByText(/^Together this is more Chainlink than you have/)).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "sell-plan", project.name);
  await coin.getByRole("button", { name: "Remove the price $9,000.00 for Chainlink" }).click();
  await expect(
    coin.getByText(/^If every price is reached, you get .* You keep .* LINK\.$/)
  ).toBeVisible();
});

test("someone can have a loan watched", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/market/loan");
  await page.getByRole("link", { name: /^Save a loan and get a warning/ }).click();
  await expect(page.getByRole("heading", { name: "Loan watch", level: 1 })).toBeVisible();
  const add = page.getByRole("button", { name: "Watch this loan" });
  await expect(add).toBeDisabled();
  await page.getByRole("button", { name: "Choose a coin" }).click();
  await page.getByRole("dialog").getByLabel("Find a coin").fill("chainlink");
  await page.getByRole("dialog").getByRole("button", { name: /LINK/ }).first().click();
  await page.getByLabel("How many you put up").fill("100");
  await page.getByLabel("What you owe, in US dollars").fill("200");
  await add.click();
  // A coin is $8 here, and the lender sells at $2.50.
  const loan = page.getByRole("region", { name: "Chainlink" });
  await expect(loan.getByText("The price can fall 68.8% more")).toBeVisible();
  await expect(loan.getByText("$2.50")).toBeVisible();
  await loan.getByRole("button", { name: "Change the Chainlink loan" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("What you owe, in US dollars").fill("500");
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(loan.getByText(/^This is close/)).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "loans", project.name);
  await loan.getByRole("button", { name: "Stop watching the Chainlink loan" }).click();
  await expect(loan).toHaveCount(0);
});

test("someone can say where their coins are kept", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio");
  await openTool(page, "Where are my coins kept?");
  await expect(page.getByRole("heading", { name: "Say below where each is kept" })).toBeVisible();
  await page
    .getByLabel(/^Where .* is kept$/)
    .first()
    .selectOption({ label: "At an exchange" });
  await expect(
    page.getByRole("heading", { name: /of what you have is at exchanges$/ })
  ).toBeVisible();
  await expect(page.getByText(/: you could lose \$/)).toBeVisible();
  await page.reload();
  await expect(page.getByLabel(/^Where .* is kept$/).first()).toHaveValue("exchange");
  await expectNoSidewaysScroll(page);
  await shot(page, "where-kept", project.name);
});

test("someone can say that they paid with coins or gave them away", async ({ page }, {
  project,
}) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio");
  await openTool(page, "What did I spend?");
  await expect(page.getByRole("heading", { name: "Nothing here yet" })).toBeVisible();

  const add = async (what: string, verb: string, worth: string) => {
    await page.goto("/portfolio/native");
    await page.getByRole("button", { name: "Add a sale" }).click();
    const form = page.getByRole("dialog");
    await form.getByLabel("What happened to them?").selectOption(what);
    await form.getByLabel(`How much ETH did you ${verb}?`).fill("0.01");
    await form.getByLabel(`When did you ${verb} it?`).fill("2025-12-01");
    await form.getByLabel(/^What was it worth that day/).fill(worth);
    await form.getByRole("button", { name: "Save", exact: true }).click();
    await expect(form).toBeHidden();
  };
  await add("I paid for something with them", "spend", "25");
  await expect(page.getByText(/^Spent 0.01 ETH, worth \$25.00/)).toBeVisible();
  await add("I gave them away", "give", "30");
  await expect(page.getByText(/^Gave away 0.01 ETH, worth \$30.00/)).toBeVisible();

  await page.goto("/portfolio/spent");
  const totals = page.getByRole("region", { name: "Altogether" });
  await expect(totals.getByText("$25.00", { exact: true })).toBeVisible();
  await expect(totals.getByText("$30.00", { exact: true })).toBeVisible();
  await expect(totals.getByText(/^Those coins would be worth /)).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "spent", project.name);
});

test("someone finds what is missing in their records and puts it right", async ({ page }, {
  project,
}) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio/native");
  // More than the purchases before it add up to.
  await page.getByRole("button", { name: "Add a sale" }).click();
  const form = page.getByRole("dialog");
  await form.getByLabel(/^How much ETH did you sell/).fill("0.5");
  await form.getByLabel(/^When did you sell it/).fill("2016-03-01");
  await form.getByLabel(/^What did you .* in total/).fill("5");
  await form.getByRole("button", { name: "Save sale" }).click();
  await expect(form).toBeHidden();

  await page.goto("/portfolio");
  await openTool(page, "What needs fixing?");
  const sold = page.getByRole("listitem").filter({ hasText: "When did you buy the" });
  await expect(sold).toHaveCount(1);
  await expect(
    page.getByRole("heading", { name: "Who has the keys to your coins?" })
  ).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "fixing", project.name);

  await sold.getByRole("link").click();
  await expect(form.getByLabel(/^How much ETH did you buy/)).toHaveValue("0.5");
  await form.getByLabel(/^When did you buy it/).fill("2016-02-01");
  await form.getByLabel(/^What did you .* in total/).fill("2");
  await form.getByRole("button", { name: "Save purchase" }).click();
  await expect(page).toHaveURL(/\/portfolio\/fixing$/);
  await expect(page.getByText(/need(s)? fixing\./).first()).toBeVisible();
  await expect(sold).toHaveCount(0);
});

test("someone who was away sees what happened since", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  const news = page.getByRole("region", { name: "Since your last visit" });
  await page.goto("/portfolio");
  await expect(page.getByRole("heading", { level: 1, name: "Portfolio" })).toBeVisible();
  await expect(news).toHaveCount(0);
  await page.getByRole("button", { name: "a few coins" }).click();
  await expect(page.getByRole("status", { name: "Coins that arrived" })).toContainText("+");

  // As if that was three days ago.
  await page.evaluate(() => {
    const key = "nexus:last-visit";
    const visit = JSON.parse(localStorage.getItem(key)!);
    localStorage.setItem(key, JSON.stringify({ ...visit, last: visit.last - 3 * 86_400_000 }));
  });
  await page.goto("/portfolio");
  await expect(news.getByText("You were last here 3d ago.")).toBeVisible();
  await expect(news.getByRole("heading", { name: "What moved" })).toBeVisible();
  await expect(news.getByText(/^\+[\d.]+ /).first()).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "since-visit", project.name);

  // It stays while they look around, until they put it away.
  await page.goto("/");
  await expect(news).toBeVisible();
  await news.getByRole("button", { name: "Hide this" }).click();
  await expect(news).toHaveCount(0);
  await page.goto("/portfolio");
  await expect(page.getByRole("heading", { level: 1, name: "Portfolio" })).toBeVisible();
  await expect(news).toHaveCount(0);
});

test("someone sees how much to set aside for taxes", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  const today = new Date().toISOString().slice(0, 10);
  await page.goto("/portfolio/native");
  await page.getByRole("button", { name: "Add a sale" }).click();
  const form = page.getByRole("dialog");
  await form.getByLabel(/^How much ETH did you sell/).fill("0.1");
  await form.getByLabel(/^When did you sell it/).fill(today);
  await form.getByLabel(/^What did you .* in total/).fill("90000");
  await form.getByRole("button", { name: "Save sale" }).click();
  await expect(form).toBeHidden();

  await page.goto("/portfolio/taxes");
  await page.getByRole("link", { name: "How much should I set aside?" }).click();
  const year = page.getByRole("region", { name: `${today.slice(0, 4)} so far` });
  const total = year.getByText(/^\$[\d,]+\.\d\d$/).first();
  await expect(year.getByText(/^Gains on coins kept for/).first()).toBeVisible();
  const before = await total.innerText();
  await page.getByLabel("On your income").fill("50");
  await page.getByLabel("On coins kept for more than a year").fill("40");
  await expect(total).not.toHaveText(before);
  const after = await total.innerText();
  await expectNoSidewaysScroll(page);
  await shot(page, "set-aside", project.name);

  await page.reload();
  await expect(page.getByLabel("On your income")).toHaveValue("50");
  await expect(total).toHaveText(after);
  await page.getByRole("button", { name: "Spanish rules" }).click();
  await expect(page.getByLabel("On your income")).toHaveCount(0);
  await expect(year.getByText(/^€[\d,]+\.\d\d$/).first()).toBeVisible();
});

test("someone downloads a folder for their accountant", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio/taxes");
  await page.getByRole("link", { name: "A folder for your accountant" }).click();
  const button = page.getByRole("link", { name: /^Download the folder for \d{4}$/ });
  await expect(button).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "accountant", project.name);
  const waiting = page.waitForEvent("download");
  await button.click();
  const file = await waiting;
  expect(file.suggestedFilename()).toMatch(/^folioheron-for-accountant-\d{4}\.zip$/);

  // The page in it opens on its own, without a connection.
  const files = unzipSync(readFileSync(await file.path()));
  await page.context().setOffline(true);
  await page.setContent(strFromU8(files["1-read-me-first.html"]));
  await expect(
    page.getByRole("heading", { name: /^Crypto records for the tax year/ })
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "What is missing" })).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "accountant-page", project.name);
});

test("someone looks back at what they sold, earned and spread", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  for (const [path, title, name] of [
    ["never-sold", "What if I had never sold?", "never-sold"],
    ["earned", "What have my coins earned?", "earned"],
    ["together", "Do my coins move together?", "together"],
  ]) {
    await page.goto("/portfolio");
    await openTool(page, title);
    await expect(page).toHaveURL(new RegExp(`/portfolio/${path}$`));
    const main = page.getByRole("region", { name: /^(Altogether|In short)$/ });
    await expect(main).toBeVisible();
    await expectNoSidewaysScroll(page);
    await shot(page, name, project.name);
  }
  await expect(page.getByText(/^Went the same way on \d+ of \d+ days/).first()).toBeVisible();
});

test("someone sees what buying more would do", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio");
  await openTool(page, "What if I buy more?");
  const heading = page.getByRole("region", { name: "The answer" }).getByRole("heading");
  await expect(heading).toHaveText(/^Your new average price: \$[\d,.]+$/);
  const before = await heading.innerText();
  await page.getByLabel("You spend, in USD").fill("5000");
  await expect(heading).not.toHaveText(before);
  await expectNoSidewaysScroll(page);
  await shot(page, "buy-more", project.name);
  await page.getByLabel("You spend, in USD").fill("");
  await expect(page.getByText("Type a number in every field.")).toBeVisible();
});

test("anyone can see how long coins would last", async ({ page }, { project }) => {
  await page.goto("/market/live-off-coins");
  const heading = page.getByRole("region", { name: "The answer" }).getByRole("heading");
  await page.getByLabel("Your coins are worth").fill("12000");
  await page.getByLabel("You need each month").fill("1000");
  await page.getByLabel("The price of your coins").selectOption("0");
  await expect(heading).toHaveText("12 months");
  await expect(page.getByRole("row", { name: /^Prices halve right at the start/ })).toContainText(
    "6 months"
  );
  await expect(page.getByRole("button", { name: "Use the total of my portfolio" })).toHaveCount(0);
  await expectNoSidewaysScroll(page);
  await shot(page, "live-off", project.name);
  await page.goto("/");
  await openDemo(page);
  await page.goto("/market/live-off-coins");
  await page.getByRole("button", { name: "Use the total of my portfolio" }).click();
  await expect(page.getByLabel("Your coins are worth")).not.toHaveValue("100000");
});

test("anyone can look up a coin that changed its name", async ({ page }, { project }) => {
  await page.goto("/market/new-names");
  await expect(page.getByRole("heading", { name: "TON is now GRAM" })).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "new-names", project.name);
  await page.getByRole("searchbox", { name: "Search by the old or the new name" }).fill("matic");
  await expect(page.getByRole("heading", { level: 2, name: / is now | moved/ })).toHaveCount(1);
  await expect(page.getByText("Can still be swapped")).toBeVisible();
  await page.getByRole("searchbox", { name: "Search by the old or the new name" }).fill("zzz");
  await expect(page.getByText(/^Not on this list/)).toBeVisible();
});

test("anyone can check whether a website is real", async ({ page }, { project }) => {
  await page.goto("/market/check-website");
  const field = page.getByLabel("Link or email address");
  const answer = page.getByRole("region", { name: "The answer" });
  await field.fill("https://www.coinbase.com/signin");
  await expect(answer).toContainText("This is a real address of Coinbase");
  await field.fill("https://coinbase.com.verify-login.io/signin");
  await expect(answer).toContainText("Don't sign in there");
  await expect(answer).toContainText("What counts is the end, and that is verify-login.io.");
  await expect(answer.getByRole("link", { name: "Go to the real coinbase.com" })).toHaveAttribute(
    "href",
    "https://coinbase.com"
  );
  await expectNoSidewaysScroll(page);
  await shot(page, "check-website", project.name);
  await field.fill("example.com");
  await expect(answer).toContainText("Folioheron doesn't know example.com");
  await field.fill(`${"abandon ".repeat(11)}about`);
  await expect(answer).toContainText("That looks like a private key or a recovery phrase");
  await expect(field).toHaveValue("");
});

test("anyone can ask to be paid in crypto", async ({ page }, { project }) => {
  await page.goto("/market/get-paid");
  const address = page.getByLabel("Your own address, where the coins should arrive");
  const request = page.getByRole("article", { name: "Your payment request" });
  await address.fill("0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045");
  await page.getByLabel("What you want to get").selectOption("USDC on Base");
  await page.getByLabel("How much").fill("25");
  await expect(request.getByRole("heading", { name: "Please pay 25 USDC" })).toBeVisible();
  await expect(request.getByText("Only on the Base network")).toBeVisible();
  await expect(request.getByRole("img", { name: "Code to scan with a wallet" })).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "get-paid", project.name);
  await page.getByLabel("What the code holds").selectOption("address");
  await expect(request.getByText(/^The code only holds the address/)).toBeVisible();
  await page.getByLabel("What you want to get").selectOption("ETH on Ethereum");
  await expect(request.getByRole("heading", { name: /^Please pay 0\.\d+ ETH$/ })).toBeVisible();
  await page.getByLabel("Counted in").selectOption("ETH");
  await expect(request.getByRole("heading", { name: "Please pay 25 ETH" })).toBeVisible();
  // One letter was changed, so its check doesn't fit.
  await address.fill("0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96046");
  await expect(page.getByText("Don't use it: a letter is wrong or missing")).toBeVisible();
  await expect(request).toHaveCount(0);
});

test("anyone can see how much they could put in", async ({ page }, { project }) => {
  await page.goto("/market/how-much");
  const answer = page.getByRole("region", { name: "The answer" });
  await page.getByLabel("What you spend in a month").fill("2000");
  await page.getByLabel("Your savings, without crypto").fill("20000");
  await page.getByLabel("What you'll need of them within five years").fill("4000");
  await expect(answer.getByRole("heading")).toHaveText("Up to about $300.00");
  await expect(page.getByRole("row", { name: /^5%/ })).toContainText("$500.00");
  await expectNoSidewaysScroll(page);
  await shot(page, "how-much", project.name);
  await page.getByLabel("What you already have in crypto").fill("10000");
  await expect(answer.getByRole("heading")).toHaveText("You already have enough in crypto");
  await page.getByLabel("I have expensive debts, such as on a credit card").check();
  await expect(answer.getByRole("heading")).toHaveText("Nothing yet: pay off your debts first");
});

test("someone can set coins aside for a child", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio/children");
  await page.getByLabel("Nickname of a child").fill("Bean");
  await page.getByRole("button", { name: "Add child" }).click();
  const child = page.getByRole("region", { name: "Bean" });
  await expect(child.getByText("Nothing is set aside yet.")).toBeVisible();
  await child.getByRole("button", { name: "Set coins aside for Bean" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Coin", { exact: true }).selectOption("Ethereum");
  await dialog.getByLabel("How many ETH").fill("999999");
  await expect(dialog.getByText(/^You only have/)).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Set aside" })).toBeDisabled();
  await dialog.getByLabel("How many ETH").fill("0.5");
  await dialog.getByRole("button", { name: "Set aside" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(child.getByText("0.5 ETH")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "children", project.name);
  // It is still there after a reload.
  await page.reload();
  await expect(child.getByText("0.5 ETH")).toBeVisible();
  await child.getByRole("button", { name: "Take Ethereum back from Bean" }).click();
  await expect(child.getByText("Nothing is set aside yet.")).toBeVisible();
  await child.getByRole("button", { name: "Remove Bean" }).click();
  await dialog.getByRole("button", { name: "Remove" }).click();
  await expect(child).toHaveCount(0);
});

test("anyone can compare what exchanges charge", async ({ page }, { project }) => {
  await page.goto("/market/exchange-fees");
  await page.getByLabel("You buy for").fill("2000");
  const kraken = page.getByRole("listitem").filter({ hasText: "Kraken Pro" });
  await expect(kraken).toContainText("$16.00");
  await expect(kraken).toContainText("$8.00");
  await expect(kraken).toContainText("$20.00");
  await expectNoSidewaysScroll(page);
  await shot(page, "exchange-fees", project.name);
  await page.getByLabel("You buy for").fill("nothing");
  await expect(page.getByText("Type an amount above zero.")).toBeVisible();
});

test("anyone can compare a Bitcoin fund with the coin", async ({ page }, { project }) => {
  await page.goto("/market/bitcoin-funds");
  await page.getByLabel("You buy for").fill("1000");
  const answer = page.getByRole("region", { name: "The answer" });
  await expect(answer).toContainText("$24.72");
  await expect(answer).toContainText("$5.00");
  await expect(
    page.getByText("After about 2 years the fund has cost you more than buying the coin.")
  ).toBeVisible();
  await expect(page.getByRole("row", { name: /^GBTC/ })).toContainText("$140.");
  await expectNoSidewaysScroll(page);
  await shot(page, "bitcoin-funds", project.name);
  await page.getByLabel("Years you keep it").fill("0");
  await expect(page.getByText("Type a number in every field.")).toBeVisible();
});

test("anyone can see whether mining at home pays", async ({ page }, { project }) => {
  await page.goto("/market/mining");
  const heading = page.getByRole("region", { name: "The answer" }).getByRole("heading");
  await expect(heading).toHaveText(/^You'd lose about \$2\d\d\.\d\d a month$/);
  await expectNoSidewaysScroll(page);
  await shot(page, "mining", project.name);
  await page.getByLabel("Electricity per kWh, in USD").fill("0.05");
  await expect(heading).toHaveText(/^You'd make about \$6\d\.\d\d a month$/);
  await expect(page.getByText(/paid for after: About 3 years/)).toBeVisible();
  await page.getByLabel("Machine", { exact: true }).selectOption("Avalon Q");
  await expect(page.getByText(/^Type what the machine costs/)).toBeVisible();
});

test("anyone can see Bitcoin on a day of the year", async ({ page }, { project }) => {
  await page.goto("/market/on-this-day?day=05-22");
  await expect(page.getByText(/^Two pizzas were bought/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Bitcoin's price on May 22" })).toBeVisible();
  await expect(page.getByRole("row", { name: /^2013/ })).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "on-this-day", project.name);
  await page.getByLabel("Month", { exact: true }).selectOption("February");
  await page.getByLabel("Day", { exact: true }).selectOption("29");
  await expect(page.getByRole("row", { name: /^20/ }).first()).toHaveText(/^20\d[048]/);
  await page.getByRole("button", { name: "After that: March 6" }).click();
  await expect(
    page.getByText("The US president ordered a national Bitcoin reserve.")
  ).toBeVisible();
});

test("anyone can see whether smaller coins are gaining", async ({ page }, { project }) => {
  await page.goto("/market/bitcoin-share");
  await expect(page.getByRole("region", { name: "The answer" })).toBeVisible();
  await expect(page.getByText(/^\d+ of \d+ coins$/)).toHaveCount(3);
  await expectNoSidewaysScroll(page);
  await shot(page, "bitcoin-share", project.name);
});

test("anyone can keep every price of a coin", async ({ page }) => {
  await page.goto("/market/bitcoin");
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("link", { name: "Download every daily price" }).click(),
  ]);
  expect(file.suggestedFilename()).toMatch(/^btc-prices-.*\.xlsx$/);
});

test("anyone can take the quiz", async ({ page }, { project }) => {
  await page.goto("/guides");
  await page.getByRole("link", { name: /^A short crypto quiz/ }).click();
  const heading = page.getByRole("heading", { level: 2 });
  await expect(page.getByText("Question 1 of 10")).toBeVisible();
  await page.getByRole("button", { name: "Your bank" }).click();
  await expect(page.getByText("Not quite.")).toBeVisible();
  await expect(page.getByRole("button", { name: /^Only whoever has that address/ })).toBeDisabled();
  await page.getByRole("button", { name: "Next question" }).click();
  await expect(page.getByText("Question 2 of 10")).toBeVisible();
  await expect(heading).toBeFocused();
  await page.getByRole("button", { name: /^On paper/ }).click();
  await expect(page.getByText("That's right.")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "quiz", project.name);
  for (let i = 3; i <= 10; i++) {
    await page.getByRole("button", { name: "Next question" }).click();
    await expect(page.getByText(`Question ${i} of 10`)).toBeVisible();
    await page.getByRole("main").getByRole("listitem").getByRole("button").first().click();
  }
  await page.getByRole("button", { name: "See your result" }).click();
  // The first answer is right in three of the questions, of which one was the second.
  await expect(heading).toHaveText("3 of 10 questions right");
  await expectNoSidewaysScroll(page);
  await shot(page, "quiz-result", project.name);
  await page.getByRole("button", { name: "Do it again" }).click();
  await expect(page.getByText("Question 1 of 10")).toBeVisible();
});

test("anyone can practice with pretend money", async ({ page }, { project }) => {
  await page.goto("/market/practice");
  const total = page.getByRole("region", { name: "Your practice total" });
  await expect(total.getByText("$10,000.00 left to spend")).toBeVisible();
  const dialog = page.getByRole("dialog");
  const buy = async (coin: string, usd: string) => {
    await page.getByRole("button", { name: "Buy a coin" }).click();
    await dialog.getByLabel("Find a coin").fill(coin);
    await dialog.getByRole("button", { name: coin }).first().click();
    await dialog.getByLabel("How many dollars do you want to spend?").fill(usd);
  };
  await buy("Ethereum", "10001");
  await expect(dialog.getByText(/^That is more than you have/)).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Buy with pretend money" })).toBeDisabled();
  await dialog.getByLabel("How many dollars do you want to spend?").fill("4000");
  await dialog.getByRole("button", { name: "Buy with pretend money" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(total.getByText("$6,000.00 left to spend")).toBeVisible();
  await expect(total.getByText(/^All of it in Bitcoin would be \$10,000\.00/)).toBeVisible();
  await buy("Bitcoin", "1000");
  await dialog.getByRole("button", { name: "Buy with pretend money" }).click();
  await expect(total.getByText("$5,000.00 left to spend")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "practice", project.name);

  // It is still there after a reload, and can be sold.
  await page.reload();
  await page.getByRole("button", { name: "Sell Ethereum" }).click();
  await dialog.getByRole("button", { name: "All" }).click();
  await dialog.getByRole("button", { name: "Sell for pretend money" }).click();
  await expect(total.getByText("$9,000.00 left to spend")).toBeVisible();
  await expect(page.getByRole("button", { name: "Sell Ethereum" })).toHaveCount(0);

  await page.getByRole("button", { name: "Start over" }).click();
  await dialog.getByRole("button", { name: "Start over" }).click();
  await expect(total.getByText("$10,000.00 left to spend")).toBeVisible();
});

test("someone can see whether they beat inflation", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio");
  await openTool(page, "Did I beat inflation?");
  const answer = page.getByRole("region", { name: "The answer" });
  await expect(answer.getByRole("heading", { name: /beat inflation|not so far/ })).toBeVisible();
  await expect(answer.getByText("Keeping up with prices took")).toBeVisible();
  // The shops' prices haven't moved since the demo's purchases, so it took nothing at all.
  await expect(answer.getByText("$0.00", { exact: true })).toBeVisible();
  await expect(
    page.getByText(/^These are prices in American shops, up to November 2025/)
  ).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "inflation", project.name);
});

test("someone can compare two coins", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/market/bitcoin");
  await page.getByRole("link", { name: "Compare with another coin" }).click();
  await expect(page.getByRole("heading", { name: "Compare two coins", level: 1 })).toBeVisible();
  const numbers = page.getByRole("table");
  await expect(numbers.getByRole("columnheader", { name: "Bitcoin" })).toBeVisible();
  await expect(numbers.getByRole("columnheader", { name: "Ethereum" })).toBeVisible();
  // In the tests, Bitcoin went up by more than Ethereum.
  const chart = page.getByRole("region", { name: "How they moved" });
  await expect(chart.getByText(/^Bitcoin did better/)).toBeVisible();
  await chart.getByRole("button", { name: "1W, One week" }).click();
  await expect(chart.getByRole("button", { name: "1W, One week" })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
  await expect(chart.getByText(/^Bitcoin did better/)).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "compare-coins", project.name);

  await page.getByRole("button", { name: /Ethereum.*Change/ }).click();
  const dialog = page.getByRole("dialog");
  // The same coin twice would say nothing.
  await dialog.getByLabel("Find a coin").fill("bitcoin");
  await expect(dialog.getByRole("button", { name: /^Bitcoin BTC/ })).toHaveCount(0);
  await dialog.getByLabel("Find a coin").fill("chainlink");
  await dialog.getByRole("button", { name: /LINK/ }).first().click();
  await expect(numbers.getByRole("columnheader", { name: "Chainlink" })).toBeVisible();
  await expect(page).toHaveURL(/a=bitcoin&b=chainlink/);
  // The tests have no past prices for it.
  await expect(chart.getByText("Nobody recorded prices for both coins")).toBeVisible();
  await page.reload();
  await expect(numbers.getByRole("columnheader", { name: "Chainlink" })).toBeVisible();
});

test("someone can share a portfolio by private link, and turn it off", async ({
  page,
  browser,
  baseURL,
}, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio");
  await page.getByRole("button", { name: "Share by private link" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Also show how much it gained").check();
  await dialog.getByRole("button", { name: "Make a link" }).click();
  const url = await dialog.getByLabel("Private link").inputValue();
  expect(url).toMatch(/\/shared#[\w-]{32}$/);
  await shot(page, "share-link", project.name);

  const other = await browser.newContext({ ...project.use, baseURL });
  const friend = await other.newPage();
  const asked: string[] = [];
  friend.on("request", (r) => asked.push(r.url() + JSON.stringify(r.headers())));
  await friend.goto(url);
  await expect(friend.getByRole("heading", { level: 1 })).toHaveText("A shared portfolio");
  const coins = friend.getByRole("list", { name: "How it is divided" });
  await expect(coins.getByRole("listitem").first()).toContainText(/\d+%/);
  await expect(friend.getByText("Since the coins were bought")).toBeVisible();
  await expect(friend.getByText("This one is from the demo")).toBeVisible();
  await expect(friend.getByRole("main")).not.toContainText(/\$|0x/);
  await expect(friend.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expectNoSidewaysScroll(friend);
  await shot(friend, "shared-portfolio", project.name);
  // What the link ends with is in no address that a server or another website gets to see.
  expect(asked.filter((a) => a.includes(url.split("#")[1]))).toEqual([]);

  await dialog.getByRole("button", { name: "Stop sharing" }).click();
  await dialog.getByRole("button", { name: "Turn the link off" }).click();
  await expect(dialog.getByRole("button", { name: "Make a link" })).toBeVisible();
  await friend.reload();
  await expect(friend.getByText("This link was turned off")).toBeVisible();
  await expect(coins).toHaveCount(0);
  await other.close();
});

test("someone can make a picture to share, without amounts", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio");
  await page.getByRole("button", { name: "Make a picture to share" }).click();
  const dialog = page.getByRole("dialog");
  const picture = dialog.getByRole("img");
  await expect(picture).toHaveAccessibleName(/^My coins: [+-][\d.]+% since I bought them$/);
  await dialog.getByLabel("Name the coins that rose the most").check();
  await expect(picture).toHaveAccessibleName(/since I bought them, [A-Z]+ \+[\d.]+%/);
  await expect(picture).not.toHaveAccessibleName(/\$|0x/);
  await shot(page, "share", project.name);
  const download = page.waitForEvent("download");
  await dialog.getByRole("button", { name: "Save the picture" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("folioheron.png");
  await file.saveAs(`test-results/screenshots/${project.name}-shared.png`);
  await dialog.getByLabel("Last 24 hours").check();
  await expect(picture).toHaveAccessibleName(/in the last 24 hours/);
});

test("someone can see what they paid in fees", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio");
  await openTool(page, "Fees paid");
  await expect(page.getByText("$78.13")).toBeVisible();
  await expect(page.getByText(/For 33 transactions/)).toBeVisible();
  const ethereum = page.getByRole("row", { name: /^Ethereum/ });
  await expect(ethereum).toContainText("$77.80");
  await expectNoSidewaysScroll(page);
  await shot(page, "fees", project.name);
  await page.getByLabel("Wallet", { exact: true }).selectOption({ label: "Demo savings" });
  await expect(page.getByText("No fees found")).toBeVisible();
});

test("someone can look at their NFTs", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio");
  await openTool(page, "NFTs");
  await expect(page.getByRole("heading", { name: "NFTs", level: 1 })).toBeVisible();
  const cat = page.getByRole("img", { name: "Sleepy Cat #7" });
  await cat.scrollIntoViewIfNeeded();
  await expect.poll(() => cat.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByText("Tickets · on Base")).toBeVisible();
  await expect(page.getByText("No NFTs found in this wallet.").first()).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "nfts", project.name);
});

test("a coin's page says when it looks like a scam", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio/0xf629cbd94d3791c9250152bd8dfbdf380e2a3b9c");
  await expect(page.getByText("This coin shows signs of a scam")).toBeVisible();
  await expect(page.getByText("People who buy it may not be able to sell it again.")).toBeVisible();
  await expect(page.getByText("Looked at on Ethereum.")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "safety", project.name);
  await page.goto("/market/chainlink");
  await expect(page.getByText("No warning signs found")).toBeVisible();
  await shot(page, "safety-clear", project.name);
  // Bitcoin has no contract that could be looked at.
  await page.goto("/market/bitcoin");
  await expect(page.getByRole("heading", { name: "About Bitcoin" })).toBeVisible();
  await expect(page.getByText("Safety check")).toHaveCount(0);
});

// In parts, as GitHub's computers need up to two seconds for each page and a test has thirty.
for (const pages of [
  [
    "dashboard",
    "portfolio/history",
    "portfolio/native",
    "portfolio/taxes",
    "portfolio/sell",
    "portfolio/losses",
    "portfolio/year",
    "portfolio/checkup",
    "portfolio/where-kept",
    "portfolio/spent",
  ],
  [
    "portfolio/family-sheet",
    "portfolio/crash",
    "portfolio/timing",
    "portfolio/sell-plan",
    "portfolio/loans",
    "portfolio/fixing",
    "portfolio/set-aside",
    "portfolio/inflation",
    "portfolio/targets",
    "portfolio/compare",
  ],
  [
    "portfolio/accountant",
    "portfolio/never-sold",
    "portfolio/earned",
    "portfolio/together",
    "portfolio/buy-more",
    "portfolio/children",
    "market/live-off-coins",
    "market/could-i-sell",
    "wallets",
    "wallets/permissions",
    "alerts",
  ],
]) {
  test(`someone can cover their amounts: ${pages.join(", ")}`, async ({ page }, { project }) => {
    await page.goto("/");
    await openDemo(page);
    await page.goto("/portfolio");
    await expect(
      page
        .getByText(/^\$[\d,]+\.\d\d$/)
        .filter({ visible: true })
        .first()
    ).toBeVisible();
    await page.getByRole("button", { name: "Hide amounts" }).click();
    await expect(page.getByRole("button", { name: "Show amounts" })).toBeVisible();
    const secrets = async () => {
      await page.waitForLoadState("networkidle");
      await expect(page.locator(".animate-pulse")).toHaveCount(0);
      const text = await page.locator("main").innerText();
      // How many of a coin, and dollars other than the prices on the list.
      return text.match(/\d[\d,.]* (ETH|BTC|LINK|SOL|ENJ|USDC)\b|[-+]\$[\d,.]+|\$\d+,\d{3}\.\d\d/g);
    };
    for (const path of pages) {
      await page.goto(`/${path}`);
      const found = (await secrets()) ?? [];
      // Prices of a coin aren't secret, nor is the level an alert waits for.
      const prices = [
        "$1,597.20",
        "$1,400.00",
        "$1,600.00",
        "$50,100.00",
        "$50,000.00",
        "$3,200.00",
        "$1,500.00",
      ];
      expect
        .soft(
          found.filter((f) => !prices.includes(f)),
          path
        )
        .toEqual([]);
      await shot(page, `hidden-${path.replace("/", "-")}`, project.name);
    }
    await page.goto("/settings");
    await page.getByRole("switch", { name: "Hide amounts" }).click();
    await page.goto("/portfolio");
    await expect(
      page
        .getByText(/^\$[\d,]+\.\d\d$/)
        .filter({ visible: true })
        .first()
    ).toBeVisible();
  });
}

test("someone can see amounts in their own currency", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio");
  await expect(
    page
      .getByText(/^\$[\d,]+\.\d\d$/)
      .filter({ visible: true })
      .first()
  ).toBeVisible();
  await page.goto("/settings");
  await page.getByLabel("Currency").selectOption("EUR");
  await expect(page.getByLabel("Currency")).toHaveValue("EUR");
  await expect(page.getByText("at today's rate, also what you paid")).toBeVisible();
  await shot(page, "currency-settings", project.name);
  await page.goto("/portfolio");
  // A dollar is 90 cents in the tests.
  await expect(
    page
      .getByText(/^€[\d,]+\.\d\d$/)
      .filter({ visible: true })
      .first()
  ).toBeVisible();
  await expectNoSidewaysScroll(page);
  await expect(page.locator("main").getByText(/€/).filter({ visible: true }).first()).toBeVisible();
  // An alert watches a price in dollars, and says so.
  expect(await page.locator("main").getByText("$").allInnerTexts()).toEqual([
    expect.stringMatching(/is above \$0\.014$/),
  ]);
  await shot(page, "currency-dashboard", project.name);
  await page.goto("/portfolio/native");
  await expect(page.getByText("€1,440.00").filter({ visible: true }).first()).toBeVisible();
  await shot(page, "currency-coin", project.name);

  // An alert in euros, which stays one when the page goes back to dollars.
  await page
    .getByRole("button", { name: /^(Set an alert|Alerts: )/ })
    .first()
    .click();
  const alertForm = page.getByRole("dialog");
  await alertForm.getByLabel("Price in EUR").fill("1000000");
  await alertForm.getByRole("button", { name: "Create alert" }).click();
  await expect(alertForm).toHaveCount(0);
  await page.goto("/alerts");
  const inEuros = page.getByRole("listitem").filter({ hasText: "goes above €1,000,000.00" });
  await expect(inEuros).toContainText("Now at €");

  // And one that goes by what was paid.
  await page.goto("/portfolio/native");
  await page
    .getByRole("button", { name: /^(Set an alert|Alerts: )/ })
    .first()
    .click();
  await alertForm.getByRole("button", { name: /^Above what I paid/ }).click();
  await alertForm.getByLabel("Percent above what you paid").fill("900");
  await expectNoSidewaysScroll(page);
  await shot(page, "alert-cost", project.name);
  await alertForm.getByRole("button", { name: "Create alert" }).click();
  await expect(alertForm).toHaveCount(0);
  await page.goto("/alerts");
  await expect(
    page.getByRole("listitem").filter({ hasText: "is 900% above what you paid" })
  ).toContainText(/You paid €[\d,.]+ on average/);
  await shot(page, "alert-cost-row", project.name);
  await page.goto("/portfolio/native");
  // What was paid can be typed in euros. 80 cents were a dollar that day.
  await page.getByRole("button", { name: "Add a purchase" }).click();
  const form = page.getByRole("dialog", { name: /^When you bought/ });
  await form.getByLabel(/How much/).fill("0.01");
  await form.getByLabel(/When did you buy/).fill("2025-03-14");
  await expect(form.getByLabel("Currency")).toHaveValue("EUR");
  await form.getByRole("button", { name: /^Use €/ }).click();
  await expect(form.getByLabel(/What did you pay/)).not.toHaveValue("");
  await form.getByLabel(/What did you pay/).fill("20,40");
  await expect(form.getByText("That was $25.50 at the rate of that day.")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "currency-purchase", project.name);
  await form.getByRole("button", { name: "Save purchase" }).click();
  await expect(form).toHaveCount(0);
  await expect(page.getByText(/for €20\.40/)).toBeVisible();
  await page.getByRole("button", { name: "Edit the purchase of Mar 14, 2025" }).click();
  const edit = page.getByRole("dialog", { name: "Change this purchase" });
  await expect(edit.getByLabel(/What did you pay/)).toHaveValue("20.4");
  await edit.getByRole("button", { name: "Delete" }).click();
  await expect(edit).toHaveCount(0);
  // Taxes: dollars for the United States, or euros at the rate of each day.
  await page.goto("/portfolio/taxes");
  const total = page.getByText("Together").locator("+ dd");
  await expect(total).toContainText("$");
  await page.getByRole("button", { name: "Euro", exact: true }).click();
  await expect(total).toContainText("€");
  await expect(page.getByRole("heading", { name: "Tax report", exact: true })).toBeVisible();
  await expect(page.getByText("of its own day from the European Central Bank")).toBeVisible();
  await expect(page.locator("main").getByText(/\$\d/).filter({ visible: true })).toHaveCount(0);
  await expectNoSidewaysScroll(page);
  await shot(page, "currency-taxes", project.name);
  const file = page.waitForEvent("download");
  await page.getByRole("link", { name: /Download \d+ for Excel/ }).click();
  expect((await file).suggestedFilename()).toMatch(/^folioheron-taxes-\d+-eur\.xlsx$/);
  // No rate for it, so it says so.
  await page.goto("/settings");
  await page.getByLabel("Currency").selectOption("JPY");
  await expect(page.getByText("There is no exchange rate just now")).toBeVisible();
});

test("a visitor sees who may take coins out of a wallet", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/wallets");
  const wallet = page.getByRole("listitem").filter({ hasText: "Signs in" });
  await wallet.getByRole("button", { name: "Permissions" }).click();
  await expect(wallet.getByText("These are examples")).toBeVisible();
  await expect(wallet.getByText("A personal address")).toBeVisible();
  await expect(wallet.getByText("May take all your USDC on Ethereum")).toBeVisible();
  // There is nothing to cancel in a pretend wallet.
  await expect(wallet.getByRole("link")).toHaveCount(0);
  await expectNoSidewaysScroll(page);
  await shot(page, "permissions", project.name);
  const savings = page.getByRole("listitem").filter({ hasText: "Demo savings" });
  await savings.getByRole("button", { name: "Permissions" }).click();
  await expect(savings.getByText("Folioheron found nobody")).toBeVisible();

  // All wallets on one page.
  await page.getByRole("link", { name: "Which apps can still move my coins?" }).click();
  await expect(page.getByText("3 permissions are worth a look.")).toBeVisible();
  // Also when nothing was looked up before, where each wallet waits for the one above it.
  await page.reload();
  await expect(page.getByText("3 permissions are worth a look.")).toBeVisible();
  await expect(page.getByText("A personal address may take your coins.")).toBeVisible();
  await expect(page.getByText("Folioheron found nobody")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "all-permissions", project.name);
});

test("a visitor sees what one wallet was worth over time", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/wallets");
  const savings = page.getByRole("listitem").filter({ hasText: "Demo savings" });
  const button = savings.getByRole("button", { name: "Value over time" });
  await button.click();
  await expect(savings.getByText(/Value from \$/)).toBeAttached();
  await savings.getByRole("button", { name: /^1Y/ }).click();
  await expect(savings.getByRole("button", { name: /^1Y/ })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
  await expect(savings.locator("svg.recharts-surface").first()).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "wallet-value", project.name);
  await button.click();
  await expect(savings.getByText(/Value from \$/)).toHaveCount(0);
});

test("warns when coins leave the wallet", async ({ page }, { project }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Try the demo" }).first().click();
  await page.getByRole("button", { name: "Open the demo" }).click();
  await page.getByRole("button", { name: "No, thanks" }).click();
  await page.getByRole("button", { name: "some leave" }).click();
  await expect(page.getByText(/^Sent: 3\.375 AAVE/).first()).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("Coins left Demo wallet").first()).toBeVisible();
  await shot(page, "coins-left", project.name);
  await page.getByRole("button", { name: "New alert" }).click();
  await page.getByRole("button", { name: /^Coins leave/ }).click();
  await expect(page.getByText(/mostly a network fee/)).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "new-alert-left", project.name);
  await page.getByRole("button", { name: /^Almost long-term/ }).click();
  await expect(page.getByText(/not tax advice/)).toBeVisible();
  await expect(page.getByText("Price in dollars")).toHaveCount(0);
  await expect(page.getByText(/The US usually taxes a gain less/)).toBeVisible();
  await page.getByRole("combobox", { name: "Whose taxes" }).selectOption({ label: "Portugal" });
  await expect(page.getByText(/365 days or more are tax-free/)).toBeVisible();
  await shot(page, "new-alert-long-term", project.name);
  await page.getByRole("button", { name: "Create alert" }).click();
  await expect(page.getByText("Coins you bought are almost tax-free in Portugal")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "alert-long-term", project.name);
});

test("someone sees their own words before they sell", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio/native");
  await page.getByRole("button", { name: "Write a note about Ethereum" }).click();
  await page.getByRole("textbox", { name: "Your note about Ethereum" }).fill("For my retirement.");
  await page.getByLabel(/^What would make you sell/).fill("Not before 2040.");
  await page.getByRole("button", { name: "Save note" }).click();
  await expect(page.getByRole("region", { name: "Your note" })).toContainText("Not before 2040.");
  await page.getByRole("button", { name: "Add a sale" }).click();
  const words = page.getByRole("region", { name: "Before you sell" });
  await expect(words).toContainText("For my retirement.");
  await expect(words).toContainText("Not before 2040.");
  await expectNoSidewaysScroll(page);
  await shot(page, "own-words", project.name);
  await page.goto("/portfolio/sell");
  await page.getByRole("combobox", { name: "Coin", exact: true }).selectOption("native");
  await expect(words).toContainText("Not before 2040.");
  await page.getByRole("combobox", { name: "Coin", exact: true }).selectOption({ index: 2 });
  await expect(words).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "why you bought it and what would make you sell" })
  ).toBeVisible();
});

test("keeps a note about a coin", async ({ page }, { project }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Try the demo" }).first().click();
  await page.getByRole("button", { name: "Open the demo" }).click();
  await page.getByRole("button", { name: "No, thanks" }).click();
  await page.goto("/portfolio/native");
  await page.getByRole("button", { name: "Write a note about Ethereum" }).click();
  const box = page.getByRole("textbox", { name: "Your note about Ethereum" });
  // A recovery phrase never leaves the browser.
  const sent: string[] = [];
  page.on("request", (r) => r.url().endsWith("/api/notes") && sent.push(r.postData() ?? ""));
  await box.fill("legal winner thank year wave sausage worth useful legal winner thank yellow");
  await page.getByRole("button", { name: "Save note" }).click();
  await expect(page.getByText(/looks like a private key or a recovery phrase/)).toBeVisible();
  expect(sent).toEqual([]);
  await expectNoSidewaysScroll(page);
  await shot(page, "note-form", project.name);

  await box.fill("For the long run.\nSell half above $9,000.");
  const day = new Date(Date.now() + 40 * 86_400_000).toISOString().slice(0, 10);
  await page.getByLabel(/^Remind me on/).fill(day);
  await page.getByRole("button", { name: "Save note" }).click();
  const note = page.getByRole("region", { name: "Your note" });
  await expect(note).toContainText("Sell half above $9,000.");
  await page.reload();
  await expect(note).toContainText("For the long run.");
  await expect(note).toContainText(/Reminder on .*20\d\d/);
  await expectNoSidewaysScroll(page);
  await shot(page, "note", project.name);

  // All of them are on a page of their own, with what comes next first.
  const added = await page.evaluate(
    async (startsAt) => {
      const send = (path: string, method: string, body: object) =>
        fetch(path, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }).then((res) => res.ok);
      return Promise.all([
        send("/api/plans", "POST", { contract: "native", usd: 50, every: "week", startsAt }),
        send("/api/notes", "PUT", { contract: "coingecko:bitcoin", text: "Never sell." }),
      ]);
    },
    new Date(Date.now() + 3 * 86_400_000).toISOString()
  );
  expect(added).toEqual([true, true]);
  await note.getByRole("link", { name: "All your notes" }).click();
  await expect(page.getByRole("heading", { name: "Notes and reminders" })).toBeVisible();
  const coming = page.getByRole("region", { name: "Coming up" }).getByRole("listitem");
  await expect(coming).toHaveCount(2);
  await expect(coming.first()).toContainText("Buy $50.00 of Ethereum, every week");
  await expect(coming.last()).toContainText("Your note about Ethereum");
  const notes = page.getByRole("region", { name: "Your notes" }).getByRole("listitem");
  await expect(notes).toHaveText([/Bitcoin[\s\S]*Never sell/, /Ethereum[\s\S]*For the long run/]);
  await expectNoSidewaysScroll(page);
  await shot(page, "notes", project.name);
  await notes.first().getByRole("button", { name: "Change the note about Bitcoin" }).click();
  await notes
    .first()
    .getByRole("textbox", { name: "Your note about Bitcoin" })
    .fill("Sell some at $200,000.");
  await notes.first().getByRole("button", { name: "Save note" }).click();
  await expect(notes.first()).toContainText("Sell some at $200,000.");
  await page.goto("/portfolio/native");

  await note.getByRole("button", { name: "Change note" }).click();
  await expect(page.getByLabel(/^Remind me on/)).toHaveValue(day);
  await page.getByLabel(/^Remind me on/).fill("");
  await page.getByRole("button", { name: "Save note" }).click();
  await expect(note).toContainText("For the long run.");
  await expect(note).not.toContainText("Reminder on");

  await note.getByRole("button", { name: "Change note" }).click();
  await page.getByRole("button", { name: "Delete note" }).click();
  await expect(page.getByRole("button", { name: "Write a note about Ethereum" })).toBeVisible();
});

test("says which losses someone could use", async ({ page }, { project }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Try the demo" }).first().click();
  await page.getByRole("button", { name: "Open the demo" }).click();
  await page.getByRole("button", { name: "No, thanks" }).click();
  await page.goto("/portfolio/losses");
  await expect(page.getByText(/None of your coins would sell at a loss/)).toBeVisible();

  // Prices only rise here, so this one was bought at far too much. The oldest is sold first.
  const status = await page.evaluate(async () => {
    const res = await fetch("/api/purchases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contract: "native",
        boughtOn: "2020-03-01",
        amount: 1,
        paidUsd: 9000,
      }),
    });
    return res.status;
  });
  expect(status).toBe(201);
  await page.goto("/portfolio");
  await openTool(page, "Losses you could use");
  const total = page.getByText("Loss you could take today").locator("+ p");
  await expect(total).toHaveText(/^\$[\d,]+\.\d\d$/);
  const rows = page.getByRole("region", { name: "What you'd sell" }).getByRole("listitem");
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText("1 ETH");
  await expectNoSidewaysScroll(page);
  await shot(page, "losses", project.name);

  // Leaving every coin out leaves no loss.
  await rows.getByRole("checkbox").uncheck();
  await expect(total).toHaveText("$0.00");

  // On average they cost more than they're worth only after a purchase that was far worse still.
  await page.evaluate(() =>
    fetch("/api/purchases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contract: "native",
        boughtOn: "2020-03-02",
        amount: 1,
        paidUsd: 900_000,
      }),
    })
  );
  await page.reload();
  await page.getByRole("button", { name: "United Kingdom" }).click();
  await expect(total).toHaveText(/^£[\d,]+\.\d\d$/);
  await expect(rows.first()).toContainText("ETH");
  await expect(page.getByText("Of that, above the tax-free part")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "losses-uk", project.name);
  await page.getByRole("button", { name: "Canada" }).click();
  await expect(total).toHaveText(/^CA\$[\d,]+\.\d\d$/);
  await expect(page.getByText("Less income to pay tax on")).toBeVisible();
  // Those are all older than a year by now, so a loss on them counts in Australia only.
  await page.getByRole("button", { name: "Germany" }).click();
  await expect(page.getByText(/None of your coins would sell at a loss/)).toBeVisible();
  await page.getByRole("button", { name: "Australia" }).click();
  await expect(total).toHaveText(/^A\$[\d,]+\.\d\d$/);
  await shot(page, "losses-australia", project.name);
  await page.getByRole("button", { name: "Spain" }).click();
  await expect(page.getByText("Left over")).toBeVisible();
  await shot(page, "losses-spain", project.name);
  // All coins count as one in France, and this one cost a lot.
  await page.getByRole("button", { name: "France" }).click();
  await expect(page.getByText("Lost", { exact: true })).toBeVisible();
  await shot(page, "losses-france", project.name);
  await page.getByRole("button", { name: "Portugal" }).click();
  await expect(page.getByText(/None of your coins would sell at a loss/)).toBeVisible();
  await page.getByRole("button", { name: "Brazil" }).click();
  await expect(total).toHaveText(/^R\$/);
  await expectNoSidewaysScroll(page);
  await shot(page, "losses-brazil", project.name);
  await page.getByRole("button", { name: "Canada" }).click();
  // It is remembered, also on the page about selling.
  await page.goto("/portfolio/sell");
  await expect(page.getByRole("button", { name: "Canada" })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
});

test("says what selling today would do", async ({ page }, { project }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Try the demo" }).first().click();
  await page.getByRole("button", { name: "Open the demo" }).click();
  await page.getByRole("button", { name: "No, thanks" }).click();
  await page.goto("/portfolio");
  await openTool(page, "What if I sold today?");
  await expect(page.getByText("You'd get about")).toBeVisible();
  await expect(page.getByText(/become long-term on/).first()).toBeVisible();
  const rows = page.getByRole("region", { name: "By coin" }).getByRole("listitem");
  expect(await rows.count()).toBeGreaterThan(5);
  await expectNoSidewaysScroll(page);
  await shot(page, "sell-all", project.name);

  await page.getByRole("combobox", { name: "Coin" }).selectOption({ label: "Ethereum" });
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText("4.732 ETH");
  await page.getByRole("button", { name: "50%" }).click();
  await expect(rows).toContainText("2.366 ETH");
  await shot(page, "sell-half", project.name);

  // The United Kingdom and Canada, in their own money. The choice stays, also for the tax report.
  await page.getByRole("button", { name: "United Kingdom" }).click();
  await expect(page.getByText("Your gains this tax year")).toBeVisible();
  await expect(page.getByText(/tax-free/).first()).toBeVisible();
  await expect(rows.first()).toContainText("£");
  await expect(page.getByText(/become long-term/)).toHaveCount(0);
  await expectNoSidewaysScroll(page);
  await shot(page, "sell-uk", project.name);
  await page.getByRole("button", { name: "Canada" }).click();
  await expect(page.getByText("Half of it counts")).toBeVisible();
  await expect(rows.first()).toContainText("CA$");
  await page.getByRole("button", { name: "50%" }).click();
  await page.getByRole("combobox", { name: "Coin" }).selectOption({ label: "Ethereum" });
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText("2.366 ETH");
  await expect(rows).toContainText(/Cost CA\$/);
  await shot(page, "sell-canada", project.name);
  // Germany and Australia look at how long each coin was kept.
  await page.getByRole("button", { name: "Germany" }).click();
  await expect(page.getByText("Taxed this year")).toBeVisible();
  await expect(rows.first()).toContainText("€");
  await expect(page.getByText(/become tax-free on/).first()).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "sell-germany", project.name);
  await page.getByRole("button", { name: "Australia" }).click();
  await expect(page.getByText("Added to your income")).toBeVisible();
  await expect(page.getByText(/get the discount from/).first()).toBeVisible();
  await expect(rows.first()).toContainText("A$");
  await shot(page, "sell-australia", project.name);
  for (const [country, seen, money] of [
    ["Spain", "Taxed this year", "€"],
    ["France", "France counts the same part of every sale", "€"],
    ["Portugal", "Kept for less than 365 days", "€"],
    ["Brazil", "Taxed this month", "R$"],
  ]) {
    await page.getByRole("button", { name: country }).click();
    await expect(page.getByText(seen).first()).toBeVisible();
    await expect(rows.first()).toContainText(money);
    await expectNoSidewaysScroll(page);
    await shot(page, `sell-${country.toLowerCase()}`, project.name);
  }
  await page.getByRole("button", { name: "Canada" }).click();
  await page.goto("/portfolio/taxes");
  await expect(page.getByRole("button", { name: "Average cost" })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
});

test("warns when a coin is bought back soon after a loss", async ({ page }, { project }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Try the demo" }).first().click();
  await page.getByRole("button", { name: "Open the demo" }).click();
  await page.getByRole("button", { name: "No, thanks" }).click();
  const statuses = await page.evaluate(async () => {
    const answers = [];
    for (const trade of [
      { kind: "BUY", boughtOn: "2020-03-01", paidUsd: 9000 },
      { kind: "SELL", boughtOn: "2020-06-01", paidUsd: 100 },
    ]) {
      const res = await fetch("/api/purchases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contract: "native", amount: 1, ...trade }),
      });
      answers.push(res.status);
    }
    return answers;
  });
  expect(statuses).toEqual([201, 201]);

  await page.goto("/portfolio/native");
  await page.getByRole("button", { name: "Add a purchase" }).click();
  const form = page.getByRole("dialog");
  await form.getByLabel("How much ETH did you buy?").fill("1");
  await form.getByLabel(/What did you pay/).fill("230");
  const warning = form.getByText("You sold this coin at a loss within 30 days");
  await form.getByLabel(/When did you buy it/).fill("2020-07-02");
  await expect(warning).toHaveCount(0);
  await form.getByLabel(/When did you buy it/).fill("2020-07-01");
  await expect(warning).toContainText("Jun 1, 2020");
  await warning.scrollIntoViewIfNeeded();
  await shot(page, "buy-back-form", project.name);
  await form.getByRole("button", { name: "Save purchase" }).click();
  await expect(form).toHaveCount(0);

  await page.goto("/portfolio/taxes");
  await page.getByRole("button", { name: "2020", exact: true }).click();
  const list = page.getByRole("region", { name: "Sold at a loss and bought within 30 days" });
  await expect(list.getByRole("listitem")).toContainText("bought Jul 1, 2020");
  await expectNoSidewaysScroll(page);
  await list.scrollIntoViewIfNeeded();
  await shot(page, "buy-back-taxes", project.name);
});

test("someone hears when a coin that should stay at a dollar doesn't", async ({ page }, info) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/alerts");
  await page.getByRole("button", { name: "New alert" }).click();
  await page.getByRole("button", { name: /^Dollar coin slips/ }).click();
  await expect(page.getByText("so you don't have to pick one")).toBeVisible();
  await expect(page.getByRole("spinbutton")).toHaveCount(0);
  await expectNoSidewaysScroll(page);
  await shot(page, "alert-stable", info.project.name);
  await page.getByRole("button", { name: "Create alert" }).click();
  await expect(page.getByText("A dollar coin you have slips below $1")).toBeVisible();
  await shot(page, "alerts-stable", info.project.name);
});

test("a visitor looks back on a year", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio");
  await openTool(page, "Year in review");
  await expect(page.getByRole("heading", { name: "Year in review" })).toBeVisible();
  const years = page.getByRole("group", { name: "Year" });
  await expect(years.getByRole("button").first()).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("Made by selling").locator("+ dd")).toContainText("$");
  await expect(page.getByRole("region", { name: "By month" }).getByRole("row")).not.toHaveCount(1);
  await page.getByRole("button", { name: "Add up my fees" }).click();
  await expect(page.getByText(/^For (one|\d+) transactions?$/)).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "year-review", project.name);
  await years.getByRole("button").last().click();
  await expect(years.getByRole("button").last()).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Add up my fees" })).toBeVisible();
});

test("someone can watch for the highest price in a year", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio/native");
  await page.getByRole("button", { name: /^(Set an alert|Alerts: )/ }).click();
  const form = page.getByRole("dialog");
  await form.getByRole("button", { name: /^One-year high/ }).click();
  await expect(form.getByText("one price for each day of the year before")).toBeVisible();
  await expect(form.getByRole("spinbutton")).toHaveCount(0);
  await expectNoSidewaysScroll(page);
  await shot(page, "alert-year", project.name);
  await form.getByRole("button", { name: "Create alert" }).click();
  await expect(form).toHaveCount(0);
  await page.goto("/alerts");
  await expect(page.getByText("Ethereum reaches its highest price in a year")).toBeVisible();
  await shot(page, "alerts-year", project.name);
});

test("a coin and a famous wallet can be shared", async ({ page, context, baseURL }, {
  project,
}) => {
  const isPhone = project.name === "phone";
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() => {
    const w = window as unknown as { shared: ShareData[]; refuses?: string };
    w.shared = [];
    navigator.share = async (data) => {
      w.shared.push(data!);
      if (w.refuses) throw new DOMException("No", w.refuses);
    };
  });
  const shared = () => page.evaluate(() => (window as unknown as { shared: ShareData[] }).shared);
  const dialog = page.getByRole("dialog", { name: "Share this page" });
  const button = page.getByRole("button", { name: "Share this", exact: true });

  await page.goto("/market/bitcoin");
  await expect(button).toBeVisible();
  await shot(page, "coin-share-button", project.name);
  await button.click();
  if (isPhone) {
    expect(await shared()).toEqual([
      { title: "Bitcoin (BTC) price and chart", url: `${baseURL}/market/bitcoin` },
    ]);
    // Closed without choosing: nothing happens. Not possible after all: the window with the link.
    await page.evaluate(() => Object.assign(window, { refuses: "AbortError" }));
    await button.click();
    await expect.poll(async () => (await shared()).length).toBe(2);
    await expect(dialog).toHaveCount(0);
    await page.evaluate(() => Object.assign(window, { refuses: "NotAllowedError" }));
    await button.click();
  }
  await expect(dialog.getByLabel("Link to this page")).toHaveValue(`${baseURL}/market/bitcoin`);
  await dialog.getByRole("button", { name: "Copy" }).click();
  await expect(dialog.getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    `${baseURL}/market/bitcoin`
  );
  await expect(dialog.getByRole("link")).toHaveText([
    "WhatsApp",
    "X",
    "Facebook",
    "Telegram",
    "Email",
  ]);
  await expectNoSidewaysScroll(page);
  await shot(page, "share", project.name);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);

  await page.goto("/market/famous-wallets/tether");
  await expect(button).toBeVisible();
  await expectNoSidewaysScroll(page);
  if (!isPhone) {
    await button.click();
    await expect(dialog.getByLabel("Link to this page")).toHaveValue(
      `${baseURL}/market/famous-wallets/tether`
    );
  }
});

test("anyone can see the latest big moves of famous wallets", async ({ page }, { project }) => {
  await page.goto("/market/famous-wallets");
  await page.getByRole("link", { name: "Latest big moves" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Latest big moves");
  const moves = page.getByRole("list", { name: "Latest big moves" }).getByRole("listitem");
  await expect(moves).toHaveCount(3);
  await expect(moves.first()).toContainText("Tether");
  await expect(moves.first()).toContainText("200 BTC came in ($10,020,000.00)");
  await expect(moves.first()).toContainText(/\dm ago/);
  await expectNoSidewaysScroll(page);
  await shot(page, "big-moves", project.name);
  await page.getByRole("button", { name: "From $100 million" }).click();
  await expect(moves).toHaveCount(1);
  await moves.getByRole("link").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Binance");
});

test("anyone can see what crypto did today", async ({ page }, { project }) => {
  await page.goto("/market");
  await page.getByRole("link", { name: "Crypto today" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Crypto today");
  await expect(page.getByText(/^All coins together are worth /)).toBeVisible();
  for (const name of ["Biggest winners", "Biggest losers", "The largest coins"]) {
    await expect(page.getByRole("list", { name }).getByRole("listitem").first()).toBeVisible();
  }
  const moves = page.getByRole("list", { name: "What famous wallets moved" });
  // The largest first, whenever in the day it was.
  await expect(moves.getByRole("listitem").first()).toContainText("$");
  await expect(page.getByRole("button", { name: "Share this" })).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "today", project.name);
  await page.getByRole("list", { name: "The largest coins" }).getByRole("link").first().click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bitcoin");
});

test("anyone can turn a coin into their own money", async ({ page }, { project }) => {
  await page.goto("/market");
  await page.getByRole("link", { name: "Converter" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bitcoin to USD");
  const price = Number(await page.getByLabel("Amount in USD").inputValue());
  expect(price).toBeGreaterThan(0);
  await page.getByLabel("Amount of Bitcoin").fill("0.5");
  await expect(page.getByLabel("Amount in USD")).toHaveValue((price / 2).toFixed(2));
  await page.getByLabel("Currency").selectOption("EUR");
  await expect(page).toHaveURL(/\/market\/convert\/bitcoin-to-eur$/);
  // What was typed stays, and a dollar is 0.9 euros in the tests.
  await expect(page.getByLabel("Amount of Bitcoin")).toHaveValue("0.5");
  await expect(page.getByLabel("Amount in EUR")).toHaveValue((price * 0.45).toFixed(2));
  await page.getByLabel("Amount in EUR").fill(String(price * 1.8));
  await expect(page.getByLabel("Amount of Bitcoin")).toHaveValue("2");
  await page.getByLabel("Amount in EUR").fill("a lot");
  await expect(page.getByText("Type a number, such as 0.5.")).toBeVisible();
  await expect(page.getByLabel("Amount of Bitcoin")).toHaveValue("");
  await page.getByLabel("Amount in EUR").fill("100");
  await page.getByRole("button", { name: /Change/ }).click();
  await page.getByLabel("Find a coin").fill("kaspa");
  await page.getByRole("button", { name: /Kaspa/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Kaspa to EUR");
  await expect(page.getByLabel("Amount in EUR")).toHaveValue("100");
  await expect(page.getByRole("table", { name: "EUR to KAS" })).toContainText("€10.00");
  await expectNoSidewaysScroll(page);
  await shot(page, "convert", project.name);
  // The address opens the same again.
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Kaspa to EUR");
  await page.getByRole("link", { name: "KAS to MXN" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Kaspa to MXN");
  await page.getByRole("link", { name: "More about Kaspa" }).click();
  await page.getByRole("link", { name: "Turn it into euros, pesos and more" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Kaspa to USD");
  expect((await page.goto("/market/convert/bitcoin-to-nothing"))?.status()).toBe(404);
});

test("anyone can turn a coin into money at the price of a past day", async ({ page }, {
  project,
}) => {
  await page.goto("/market/convert/bitcoin-to-eur");
  const money = page.getByLabel("Amount in EUR");
  // $49,300, at 0.9 euros to the dollar.
  await expect(money).toHaveValue("44370.00");
  await page.getByLabel("At the price of").fill("2024-03-03");
  // $25,050 in the tests, at 0.8 from the central bank.
  await expect(money).toHaveValue("20040.00");
  await expect(page.getByText("1 BTC was €20,040.00 on Mar 3, 2024")).toBeVisible();
  await expect(page.getByText(/rate of this central bank: European Central Bank/)).toBeVisible();
  await expect(page).toHaveURL(/bitcoin-to-eur\?day=2024-03-03$/);
  await page.getByLabel("Amount of Bitcoin").fill("2");
  await expect(money).toHaveValue("40080.00");
  await expectNoSidewaysScroll(page);
  await shot(page, "convert-past", project.name);
  await page.getByRole("link", { name: "BTC to USD" }).click();
  await expect(page.getByLabel("Amount in USD")).toHaveValue("25050.00");
  await expect(page).toHaveTitle(/^Bitcoin in USD on Mar 3, 2024/);
  await page.getByLabel("At the price of").fill("2008-03-03");
  await expect(page.getByText("Choose a day between Jan 3, 2009 and today.")).toBeVisible();
  await page.getByRole("button", { name: "Back to today" }).click();
  await expect(page.getByLabel("Amount in USD")).toHaveValue("49300.00");
  await expect(page).toHaveURL(/bitcoin-to-usd$/);
});

test("anyone can see what a coin bought long ago would be worth", async ({ page }, { project }) => {
  await page.goto("/market");
  await page.getByRole("link", { name: "What if I had bought?" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("What if I had bought Bitcoin?");
  const answer = page.getByRole("region", { name: "The answer" });
  // It was $25,050 then, and is $49,300 on the market now.
  await expect(answer.getByRole("heading")).toHaveText("$100.00 would be $196.81 now");
  await page.getByLabel("Amount in USD").fill("1,000");
  await expect(answer.getByRole("heading")).toHaveText("$1,000.00 would be $1,968.06 now");
  await page.getByLabel("Amount in USD").fill("a lot");
  await expect(page.getByText("Type a number, such as 100.")).toBeVisible();
  await page.getByLabel("Amount in USD").fill("50");
  await page.getByLabel("Bought on").fill("2008-01-01");
  await expect(page.getByText("Choose a day between Jan 3, 2009 and today.")).toBeVisible();
  await page.getByRole("button", { name: "3 years ago" }).click();
  await expect(answer).toContainText("+$48.40");
  await page.getByRole("button", { name: /Change/ }).click();
  await page.getByLabel("Find a coin").fill("kaspa");
  await page.getByRole("button", { name: /Kaspa/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("What if I had bought Kaspa?");
  await expect(answer).toContainText("KAS");
  await expect(answer.locator("svg.recharts-surface")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "had-bought", project.name);
  // The address asks the same again.
  await expect(page).toHaveURL(/\/market\/what-if\/kaspa\?amount=50&currency=USD&day=20/);
  await page.reload();
  await expect(answer.getByRole("heading")).toHaveText("$50.00 would be $100.00 now");
  await expect(page).toHaveTitle(/What if you had bought \$50\.00 of Kaspa on /);
  await page.getByRole("link", { name: "More about Kaspa" }).click();
  await page.getByRole("link", { name: "What if you had bought it years ago?" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("What if I had bought Kaspa?");
});

test("anyone can see what buying a coin every month would have made", async ({ page }, {
  project,
}) => {
  await page.goto("/market");
  await page.getByRole("link", { name: "Buying regularly" }).click();
  const title = page.getByRole("heading", { level: 1 });
  await expect(title).toHaveText("What if I had bought Bitcoin every month?");
  const answer = page.getByRole("region", { name: "The answer" });
  await expect(answer).toContainText("61 times");
  await expect(answer).toContainText("$6,100.00");
  await page.getByLabel("Each time, in USD").fill("nothing");
  await expect(page.getByText("Type a number, such as 100.")).toBeVisible();
  await page.getByLabel("Each time, in USD").fill("50");
  await page.getByLabel("For how long").selectOption("10");
  await expect(answer).toContainText("121 times");
  await expect(answer).toContainText("$6,050.00");
  await page.getByLabel("How often").selectOption("week");
  await expect(title).toHaveText("What if I had bought Bitcoin every week?");
  await page.getByRole("button", { name: /Change/ }).click();
  await page.getByLabel("Find a coin").fill("kaspa");
  await page.getByRole("button", { name: /Kaspa/ }).click();
  await expect(title).toHaveText("What if I had bought Kaspa every week?");
  await expect(answer.locator("svg.recharts-surface")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "buying-regularly", project.name);
  // The address asks the same again.
  await expect(page).toHaveURL(/kaspa\?amount=50&currency=USD&every=week&years=10$/);
  await page.reload();
  await expect(answer).toContainText("from buying Kaspa regularly since");
  await expect(page).toHaveTitle(/^What if you had bought \$50\.00 of Kaspa every week\?/);
  await page.getByLabel("Currency", { exact: true }).selectOption("EUR");
  await expect(answer).toContainText("€");
  await page.getByRole("link", { name: "What if you had bought it years ago?" }).click();
  await expect(title).toHaveText("What if I had bought Kaspa?");
});

test("anyone can work out a profit, with the fees", async ({ page }, { project }) => {
  await page.goto("/market");
  await page.getByRole("link", { name: "Profit calculator" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Crypto profit calculator");
  const answer = page.getByRole("region", { name: "The answer" });
  await page.getByLabel("You pay, in USD").fill("1,000");
  await page.getByLabel("Price of one coin when you buy").fill("50");
  await page.getByLabel("Price of one coin when you sell").fill("100");
  await page.getByLabel("Fee when you buy, in %").fill("1%");
  await page.getByLabel("Fee when you sell, in %").fill("none");
  await expect(page.getByText("Type a number in every field, such as 100.")).toBeVisible();
  await page.getByLabel("Fee when you sell, in %").fill("2");
  await expect(answer.getByRole("heading")).toContainText("+$940.40");
  await expect(answer).toContainText("You would gain 94.04% on what you paid");
  await expect(answer).toContainText("$49.60");
  await expect(answer).toContainText("$51.54");
  const others = page.getByRole("table", { name: "If the price does something else" });
  await expect(others.getByRole("row", { name: /\$25\.00 \(-50%\)/ })).toContainText("-$514.90");
  await expectNoSidewaysScroll(page);
  await shot(page, "profit", project.name);
  await page.getByLabel("Price of one coin when you sell").fill("51");
  await expect(answer).toContainText("You would lose 1.04% of what you paid");
  await page.getByLabel("Currency", { exact: true }).selectOption("EUR");
  await expect(answer).toContainText("€");
  // From a coin, it starts with today's price.
  await page.goto("/market/kaspa");
  await page.getByRole("link", { name: "Work out your profit" }).click();
  await expect(page.getByLabel("Price of one coin when you buy")).not.toHaveValue("100");
  await expect(answer).toContainText("You would gain 18.80% on what you paid");
});

test("anyone can see a coin at the size of Bitcoin", async ({ page }, { project }) => {
  await page.goto("/market/kaspa");
  await page.getByRole("link", { name: "What if it was as large as Bitcoin?" }).click();
  const title = page.getByRole("heading", { level: 1 });
  await expect(title).toHaveText("What if Kaspa was as large as Bitcoin?");
  await expect(page).toHaveTitle(/^What if Kaspa was as large as Bitcoin\?/);
  const answer = page.getByRole("region", { name: "The answer" });
  await expect(answer.getByRole("heading")).toHaveText("One Kaspa would cost $36.52");
  await expect(answer).toContainText("1,503 times today's price");
  await expect(answer).toContainText("$150,303.03");
  const sizes = page.getByRole("table", { name: "Kaspa at the size of other coins" });
  await expect(sizes.getByRole("row", { name: /Ethereum/ })).toContainText("$7.11");
  await expectNoSidewaysScroll(page);
  await shot(page, "as-large-as", project.name);
  // The two can't be the same coin.
  await page.getByRole("button", { name: /Bitcoin.*Change/ }).click();
  await page.getByLabel("Find a coin").fill("kaspa");
  await expect(page.getByText("No coin by that name.")).toBeVisible();
  await page.getByLabel("Find a coin").fill("chainlink");
  await page.getByRole("button", { name: /Chainlink/ }).click();
  await expect(title).toHaveText("What if Kaspa was as large as Chainlink?");
  await expect(page).toHaveURL(/as-large-as\/chainlink\/kaspa$/);
  await page.reload();
  await expect(title).toHaveText("What if Kaspa was as large as Chainlink?");
  await page.getByRole("link", { name: "The other way round" }).click();
  await expect(title).toHaveText("What if Chainlink was as large as Kaspa?");
  await expect(answer).toContainText("0.118 times today's price");
  await page.goto("/market");
  await page.getByRole("link", { name: "As large as Bitcoin?" }).click();
  await expect(title).toHaveText("What if Ethereum was as large as Bitcoin?");
});

test("anyone sees what sending costs right now", async ({ page }, { project }) => {
  await page.goto("/guides/what-are-network-fees");
  await page.getByRole("link", { name: "What does it cost to send right now?" }).click();
  await expect(page).toHaveURL(/\/market\/fees$/);
  const row = (name: string) =>
    page.getByRole("row").filter({ has: page.getByRole("rowheader", { name }) });
  await expect(row("Ethereum")).toContainText("$0.0336");
  await expect(row("Ethereum")).toContainText("0.000065 ETH");
  await expect(row("Base")).toContainText("Less than $0.01");
  await expect(row("Bitcoin")).toContainText("Not possible");
  await expectNoSidewaysScroll(page);
  await shot(page, "fees-now", project.name);
});

test("anyone sees whether stablecoins are at $1", async ({ page }, { project }) => {
  await page.goto("/guides/what-is-a-stablecoin");
  await page.getByRole("link", { name: "Are stablecoins at $1?" }).click();
  await expect(page).toHaveURL(/\/market\/stablecoins$/);
  await expect(page.getByText("1 of 3 are at $1 right now.")).toBeVisible();
  // The furthest away comes first.
  const off = page.getByRole("table", { name: "Not at $1" }).getByRole("row");
  await expect(off.nth(1)).toContainText("$1.0300");
  await expect(off.nth(1)).toContainText("Away from $1");
  await expect(off.nth(2)).toContainText("Slightly off");
  await expect(page.getByRole("table", { name: "At $1, the largest first" })).toContainText(
    "Filler 1"
  );
  await expectNoSidewaysScroll(page);
  await shot(page, "stablecoins", project.name);
});

test("anyone sees how far coins are from their record", async ({ page }, { project }) => {
  await page.goto("/market");
  await page.getByRole("link", { name: "How far from their record?" }).click();
  // Down there a hundred logos load first, and only six at a time from the server used here.
  await expect(page).toHaveURL(/\/market\/records$/, { timeout: 20_000 });
  const rows = page.getByRole("table").getByRole("row");
  await expect(rows.nth(1)).toContainText("Bitcoin");
  await expect(rows.nth(1)).toContainText("$98,600.00");
  await expect(rows.nth(1)).toContainText("50.00%");
  await expect(rows.nth(1)).toContainText("Back there with +100.00%");
  await expect(rows).toHaveCount(101);
  await page.getByLabel("Order").selectOption("closest");
  await expect(rows.nth(1)).toContainText("Kaspa");
  await expect(rows.nth(1)).toContainText("At its record");
  await expectNoSidewaysScroll(page);
  await shot(page, "records", project.name);
});

test("anyone sees which coins have many more to come", async ({ page }, { project }) => {
  await page.goto("/market/coins-to-come");
  const rows = page.getByRole("table").getByRole("row");
  await expect(rows).toHaveCount(101, { timeout: 20_000 });
  await expect(rows.nth(1)).toContainText("Filler 1");
  await expect(rows.nth(1)).toContainText("no fixed limit");
  await expect(rows.nth(1)).toContainText("50.0%");
  await expect(rows.nth(1)).toContainText("locked for now");
  await expect(rows.nth(2)).toContainText("Chainlink");
  await expect(rows.nth(2)).toContainText("30.0%");
  await expect(rows.nth(2)).toContainText("not made yet");
  await expect(page.getByText("2 of these 100 coins have more than a quarter")).toBeVisible();
  await page.getByLabel("Order").selectOption("largest");
  await expect(rows.nth(1)).toContainText("Bitcoin");
  await expect(rows.nth(1)).toContainText("4.2%");
  await expectNoSidewaysScroll(page);
  await shot(page, "coins-to-come", project.name);
});

test("someone prints a sheet for their family", async ({ page }, { project }) => {
  const sent: string[] = [];
  page.on("request", (r) => sent.push(`${r.url()} ${r.postData() ?? ""}`));
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio");
  await openTool(page, "A sheet for your family");
  const sheet = page.getByRole("article", { name: "The sheet" });
  await expect(sheet.getByText("Ethereum ETH").first()).toBeVisible();
  const field = page.getByLabel(/^How to get to/).first();
  await field.fill("The device is in the green box");
  await expect(sheet.getByText("The device is in the green box")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "family-sheet", project.name);

  // A recovery phrase is refused, wherever in the text it is.
  const helper = page.getByLabel(/^Who can help/);
  await helper.fill(`Words: ${"legal winner thank year wave sausage ".repeat(2)}`);
  await expect(page.getByText(/so it was removed/)).toBeVisible();
  await expect(helper).toHaveValue("");

  await expect(sheet.getByText(/^As of .* · Together \$/)).toBeVisible();
  await page.getByRole("switch", { name: "Show how much there is" }).click();
  await expect(sheet.getByText(/\$/)).toHaveCount(0);

  // Only the sheet gets on paper.
  await page.emulateMedia({ media: "print" });
  await expect(sheet).toBeVisible();
  await expect(field).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).toBeHidden();
  await expect(page.getByRole("navigation").first()).toBeHidden();
  await shot(page, "family-sheet-printed", project.name);
  expect(sent.filter((s) => /green box|sausage/i.test(s))).toEqual([]);
});

test("someone sees what past crashes would do to their coins", async ({ page }, { project }) => {
  // The pretend price service knows one price for all old days, so the falls are put in here.
  await page.route("**/api/crashes", async (route) => {
    const response = await route.fetch();
    const { data } = await response.json();
    for (const crash of data.crashes) {
      crash.coins.forEach((c: { change: number; isGuess: boolean }, i: number) => {
        c.change = -75;
        c.isGuess = i === 0;
      });
    }
    await route.fulfill({ response, json: { data } });
  });
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio");
  await openTool(page, "What if a crash came?");
  const crash = page.getByRole("region", { name: "The crash of 2022" });
  await expect(crash.getByText("-75.00%").first()).toBeVisible();
  await expect(crash.getByText("300.00%")).toBeVisible();
  await expect(crash.getByText("28 months")).toBeVisible();
  await expect(crash.getByText(/had no price yet back then/)).toBeVisible();
  await crash.getByText("Coin by coin").click();
  await expect(crash.getByText("Counted like Ethereum")).toBeVisible();
  await expect(
    page.getByRole("region", { name: "The fall since October 2025" }).getByText("Not back yet")
  ).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "crash", project.name);
});

test("someone sees whether they bought at a good time", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio");
  await openTool(page, "Did I buy at a good time?");
  await expect(page.getByRole("region", { name: "In short" }).getByRole("heading")).toContainText(
    /bought/
  );
  await expect(page.getByText(/^Near the|^In the middle/).first()).toBeVisible();
  await expect(page.getByText(/^Lowest \$/).first()).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "timing", project.name);
});

test("anyone sees when a lender would sell their coins", async ({ page }, { project }) => {
  await page.goto("/market/loan?amount=10000&currency=USD&coins=0.5&price=40000&limit=80");
  const answer = page.getByRole("region", { name: "The answer" });
  await expect(
    answer.getByRole("heading", { name: "Your coins are sold at $25,000.00 each" })
  ).toBeVisible();
  await expect(answer.getByText("The price can fall 37.5% until then.")).toBeVisible();
  await expect(page.getByRole("row", { name: /-25%/ })).toContainText("You keep them");
  await expect(page.getByRole("row", { name: /-50%/ })).toContainText("The lender sells");
  await expectNoSidewaysScroll(page);
  await shot(page, "loan", project.name);
  await page.getByLabel(/^You borrow/).fill("18000");
  await expect(answer.getByText(/This loan is too large/)).toBeVisible();
  await page.getByLabel("Coins you put up").fill("");
  await expect(page.getByText(/^Type a number in every field/)).toBeVisible();
});

test("anyone sees which days are coming up", async ({ page }, { project }) => {
  await page.goto("/market/calendar");
  await expect(page.getByRole("heading", { name: "Crypto calendar", level: 1 })).toBeVisible();
  await expect(page.getByText("The next Bitcoin halving, more or less")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "calendar", project.name);
  await page.getByRole("button", { name: "Bitcoin", exact: true }).click();
  await expect(page.getByRole("main").getByRole("heading", { level: 3 })).toHaveCount(1);
  const saved = page.waitForEvent("download");
  await page.getByRole("button", { name: "Add these to my calendar" }).click();
  expect((await saved).suggestedFilename()).toBe("crypto-calendar.ics");
});

test("a beginner learns the basics", async ({ page }, { project }) => {
  await page.goto("/guides");
  await page
    .getByRole("main")
    .getByRole("link", { name: /^Learn crypto in 10 minutes/ })
    .click();
  const heading = (name: string) => page.getByRole("heading", { name });
  await expect(heading("Learn crypto in 10 minutes")).toBeVisible();
  await expect(heading("0 of 6 questions right")).toBeVisible();
  await page.getByLabel("One large bank").check();
  await expect(page.getByText("Not quite. Try another answer.")).toBeVisible();
  for (const answer of [
    "Thousands of computers that all keep the same list",
    "Nobody",
    "Only what you could lose without getting into trouble",
    "You can buy a small part of one",
    "A scam, always",
  ]) {
    await page.getByLabel(answer, { exact: true }).check();
  }
  await expect(page.getByText("That's right.")).toHaveCount(5);
  await expect(heading("5 of 6 questions right")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "learn", project.name);
  await page.getByLabel("What you bought, when, and what you paid").check();
  await expect(heading("All six right. Now you know the basics!")).toBeVisible();
});

test("anyone ticks off what keeps their coins safe", async ({ page }, { project }) => {
  const sent: string[] = [];
  await page.goto("/market/safety-checklist");
  const progress = page.getByRole("region", { name: "How far you are" });
  await expect(progress.getByRole("heading", { name: "0 of 13 done" })).toBeVisible();
  page.on("request", (r) => sent.push(r.postData() ?? ""));
  await page.getByLabel(/^My email has a password I use nowhere else/).check();
  await expect(progress.getByRole("heading", { name: "1 of 13 done" })).toBeVisible();
  await expect(progress.getByText("Next: A password manager remembers my passwords")).toBeVisible();
  expect(sent.join()).not.toContain("email");
  await expectNoSidewaysScroll(page);
  await shot(page, "safety-checklist", project.name);
  // It is still there the next time.
  await page.reload();
  await expect(page.getByLabel(/^My email has a password I use nowhere else/)).toBeChecked();
  for (const box of await page.getByRole("checkbox").all()) await box.check();
  await expect(progress.getByRole("heading", { name: "All done. Well protected!" })).toBeVisible();
  await progress.getByRole("button", { name: "Start again" }).click();
  await expect(progress.getByRole("heading", { name: "0 of 13 done" })).toBeVisible();
});

test("anyone checks whether an offer is a scam", async ({ page }, { project }) => {
  const sent: string[] = [];
  await page.goto("/market/scam-check");
  const answer = page.getByRole("region", { name: "The answer" });
  await expect(answer.getByRole("heading", { name: "Tick everything that fits" })).toBeVisible();
  page.on("request", (r) => sent.push(r.postData() ?? ""));
  await page.getByLabel("I have to decide quickly").check();
  await expect(answer.getByRole("heading", { name: "Be careful" })).toBeVisible();
  await page.getByLabel("It comes from someone I only know online").check();
  await expect(answer.getByRole("heading", { name: "This looks like a scam" })).toBeVisible();
  await page.getByLabel(/^Someone asks for my recovery phrase/).check();
  await expect(answer.getByRole("heading", { name: /^Stop\. This is almost/ })).toBeVisible();
  if (project.name === "phone") {
    await page.getByRole("link", { name: /See why$/ }).click();
    await expect(answer.getByRole("heading")).toBeInViewport();
  }
  await expectNoSidewaysScroll(page);
  await shot(page, "scam-check", project.name);
  expect(sent.join()).not.toMatch(/hurry|stranger|phrase/);
  await answer.getByRole("button", { name: "Start again" }).click();
  await expect(page.getByRole("checkbox", { checked: true })).toHaveCount(0);
});

test("anyone finds a tool among all of them", async ({ page }, { project }) => {
  await page.goto("/");
  await page.getByRole("main").getByRole("link", { name: "All tools" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "All tools" })).toBeVisible();
  await expect(page.getByText("These ask you to sign in")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "tools", project.name);
  const search = page.getByLabel("Find a tool");
  await search.fill("zebra");
  await expect(page.getByText("Nothing fits that.")).toBeVisible();
  await search.fill("gas");
  await expect(page.getByText("1 tool", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: /^What does it cost to send right now/ }).click();
  await expect(page).toHaveURL(/\/market\/fees$/);
});

test("someone works out what staking could earn", async ({ page }, { project }) => {
  await page.goto("/market/staking?amount=1000&currency=USD");
  const answer = page.getByRole("region", { name: "The answer" });
  await expect(page.getByLabel("It earns, in % a year")).toHaveValue("2.3", { timeout: 20_000 });
  await expect(answer.getByRole("heading", { name: "About $23.00 in a year" })).toBeVisible();
  await page.getByLabel("Coin", { exact: true }).selectOption("Solana");
  await expect(page.getByLabel("It earns, in % a year")).toHaveValue("5.5");
  const half = page.getByRole("row", { name: /^-50%/ });
  await expect(half).toContainText("$527.50");
  await expect(half).toContainText("-$472.50");
  await expectNoSidewaysScroll(page);
  await shot(page, "staking", project.name);

  // Their own rate stays, and one that is too good gets a warning.
  await page.getByLabel("It earns, in % a year").fill("300");
  await expect(answer.getByText(/is often a scam/)).toBeVisible();
  await page.getByLabel("It earns, in % a year").fill("");
  await expect(page.getByText(/^Type an amount, and what the coin earns/)).toBeVisible();
});

test("anyone sees how each month went for Bitcoin", async ({ page }, { project }) => {
  await page.goto("/market/bitcoin-months");
  const year = page.getByRole("region", { name: "2020" });
  await expect(year.getByRole("listitem")).toHaveCount(12, { timeout: 30_000 });
  await expect(year.getByText("The whole year")).toBeVisible();
  await expect(page.getByText(/^Bitcoin ended higher in \d+ of \d+ months\.$/)).toBeVisible();
  await expect(page.getByRole("table").getByRole("row")).toHaveCount(13);
  await expectNoSidewaysScroll(page);
  await shot(page, "bitcoin-months", project.name);
});

test("anyone sees when the next Bitcoin halving is", async ({ page }, { project }) => {
  await page.goto("/market/halving");
  const answer = page.getByRole("region", { name: "The answer" });
  await expect(answer.getByText(/^In about [\d,]+ days$/)).toBeVisible({ timeout: 20_000 });
  await expect(answer.getByText("1.5625", { exact: true })).toBeVisible();
  await expect(answer.getByText("67,650", { exact: true })).toBeVisible();
  const rows = page.getByRole("table").getByRole("row");
  await expect(rows).toHaveCount(5);
  await expect(rows.nth(1)).toContainText("Apr 20, 2024");
  await expect(rows.nth(4)).toContainText("Nov 28, 2012");
  await expectNoSidewaysScroll(page);
  await shot(page, "halving", project.name);
});

test("anyone sees the mood of the market", async ({ page }, { project }) => {
  await page.goto("/market/mood");
  // Every price doubled two days ago, which is as greedy as it gets, apart from the swings.
  const answer = page.getByRole("region", { name: "The answer" });
  await expect(answer.getByRole("paragraph").first()).toHaveText(/greed$/i, { timeout: 20_000 });
  await expect(page.getByRole("img", { name: /^\d+ of 100$/ })).toBeVisible();
  await expect(page.getByText(/below its highest price in a year\.$/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "The last year" })).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "mood", project.name);
});

test("anyone sees how bumpy a coin is", async ({ page }, { project }) => {
  await page.goto("/market/bitcoin");
  await page.getByRole("link", { name: "How bumpy is it?" }).click();
  await expect(page).toHaveURL(/\/market\/how-bumpy\/bitcoin$/);
  await expect(page.getByRole("heading", { name: "How bumpy is Bitcoin?" })).toBeVisible();
  // It doubled once, and there is nothing to hold it against.
  const best = page.getByRole("row", { name: /^Best day/ });
  await expect(best).toContainText("+100.00%");
  await expect(best.getByRole("cell")).toHaveCount(1);
  await page.getByRole("link", { name: "How bumpy is Ethereum?" }).click();
  await expect(page.getByRole("heading", { name: "How bumpy is Ethereum?" })).toBeVisible();
  await expect(best.getByRole("cell")).toHaveCount(2);
  await expectNoSidewaysScroll(page);
  await shot(page, "how-bumpy", project.name);
});

test("anyone can check an address, which stays in their browser", async ({ page }, { project }) => {
  const sent: string[] = [];
  page.on("request", (r) => sent.push(`${r.url()} ${r.postData() ?? ""}`));
  await page.goto("/market/check-address");
  const [first, second] = [
    page.getByLabel("Address", { exact: true }),
    page.getByLabel("Compare with"),
  ];
  const right = "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045";
  await first.fill(right);
  await expect(page.getByText("It wasn't mistyped")).toBeVisible();
  await expect(page.getByText("Vitalik Buterin made this address public")).toBeVisible();
  await second.fill("0xd8da000000000000000000000000000000006045");
  await expect(page.getByText("Don't send: these are two different addresses")).toBeVisible();
  await expect(page.getByText(/Scammers make such addresses/)).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "check-address", project.name);
  await second.fill(right.toLowerCase());
  await expect(page.getByText("Both are the same, letter by letter")).toBeVisible();
  await second.fill("");

  await first.fill("0xd8da000000000000000000000000000000006045");
  await expect(
    page.getByText("It looks like Vitalik Buterin, but it is another address")
  ).toBeVisible();
  await first.fill("0x514910771af9ca656af840dff83e8264ecf986ca");
  await expect(page.getByText("This is the contract of Chainlink, not a wallet")).toBeVisible();
  await first.fill("test test test test test test test test test test test junk");
  await expect(page.getByText("That looks like a private key or a recovery phrase")).toBeVisible();
  await expect(first).toHaveValue("");
  expect(sent.filter((s) => /d8da|514910|junk/i.test(s))).toEqual([]);
});

test("anyone can put a price on their own website, but no other page", async ({
  page,
  context,
  baseURL,
}, { project }) => {
  await page.goto("/market/kaspa");
  await page.getByRole("link", { name: "Show this price on your website" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("A price box for your website");
  await page.getByLabel("Language of the box").selectOption("es");
  await page.getByLabel("Light or dark").selectOption("dark");
  const box = page.frameLocator("iframe");
  await expect(box.getByRole("link")).toContainText("$0.0243");
  await expect(box.getByRole("link")).toContainText("+9.40% en un día");
  // Its own style works, though it may have no other.
  await expect(box.getByRole("link")).toHaveCSS("border-radius", "16px");
  // The same in both, or the browser fills the corners.
  await expect(box.locator("html")).toHaveCSS("color-scheme", "dark");
  await expect(page.locator("iframe")).toHaveCSS("color-scheme", "dark");
  await expectNoSidewaysScroll(page);
  await shot(page, "price-box", project.name);
  const code = await page.getByLabel("Code for your website").inputValue();
  expect(code).toMatch(
    /^<iframe src="[^"]+\/embed\/kaspa\?currency=USD&amp;lang=es&amp;look=dark" title="Price of Kaspa/
  );

  await page.getByRole("button", { name: "Add a coin" }).click();
  await page.getByLabel("Find a coin").fill("ethereum");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /Ethereum/ })
    .first()
    .click();
  await expect(box.getByRole("link", { name: /Kaspa|Ethereum/ })).toHaveCount(2);
  await expect(box.getByRole("link", { name: /Ethereum/ })).toContainText("$1,600.00");
  // All of it fits, down to the last line.
  const fits = await box
    .locator("html")
    .evaluate((el) => el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth);
  expect(fits).toBe(true);
  await expectNoSidewaysScroll(page);
  await shot(page, "price-box-two", project.name);
  await expect(page.getByLabel("Code for your website")).toHaveValue(/embed\/kaspa,ethereum\?/);
  await page.getByRole("button", { name: "Remove Ethereum" }).click();
  await expect(page.getByLabel("Code for your website")).toHaveValue(code);

  // Somebody's website, which tries to show other pages as well.
  const blog = await context.newPage();
  const here = code.replace(/src="[^"]+(\/embed\/[^"]+)"/, `src="${baseURL}$1"`);
  const others = ["/market", "/", "/embed/kaspa/more"].map(
    (path) => `<iframe title="${path}" src="${baseURL}${path}"></iframe>`
  );
  const server = createServer((_, res) =>
    res.setHeader("Content-Type", "text/html").end(`<h1>My blog</h1>${here}${others.join("")}`)
  );
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  await blog.goto(`http://127.0.0.1:${(server.address() as AddressInfo).port}/`);
  const shown = blog.frameLocator('iframe[title^="Price of"]').getByRole("link");
  await expect(shown).toContainText("Kaspa");
  for (const path of ["/market", "/", "/embed/kaspa/more"]) {
    await expect(blog.frameLocator(`iframe[title="${path}"]`).locator("body")).not.toContainText(
      /Folioheron|not found/i
    );
    const { headers } = await fetch(baseURL + path);
    expect(headers.get("x-frame-options")).toBe("DENY");
    expect(headers.get("content-security-policy")).toContain("frame-ancestors 'none'");
  }
  const [opened] = await Promise.all([context.waitForEvent("page"), shown.click()]);
  await expect(opened).toHaveURL(/\/market\/kaspa/);
  await expect(opened.getByRole("heading", { level: 1 })).toContainText("Kaspa");
  server.close();
});

test("a word someone doesn't know leads to what it means", async ({ page }, { project }) => {
  await page.goto("/market/bitcoin");
  await page.getByRole("link", { name: "Circulating supply" }).click();
  await expect(page).toHaveURL(/\/guides\/crypto-words#circulating-supply$/);
  const title = page.getByRole("heading", { level: 1 });
  await expect(title).toHaveText("Crypto words, explained simply");
  await expect(page.locator("#circulating-supply")).toBeInViewport();
  expect(await page.locator(":target").getAttribute("id")).toBe("circulating-supply");
  await expect(page.locator("#circulating-supply")).toContainText("How many coins of a kind");
  await shot(page, "word", project.name);
  // Also a word that Help has, and one with a guide.
  const all = page.getByRole("navigation", { name: "Go to a word" }).getByRole("link");
  await expect(all).toHaveCount(32);
  // Numbers come before letters.
  await expect(all.first()).toHaveText("24h volume");
  await expect(all.nth(1)).toHaveText("Airdrop");
  await page.goto("/help");
  await expect(page.getByText("Letting Folioheron know which wallet is yours")).toBeVisible();
  await page.getByRole("link", { name: "More crypto words" }).click();
  await expect(title).toHaveText("Crypto words, explained simply");
  await expect(page.locator("#wallet-address")).toContainText("It's like an account number");
  await expectNoSidewaysScroll(page);
  await shot(page, "words", project.name);
  await page.getByRole("link", { name: "What is staking?" }).click();
  await expect(title).toHaveText("What is staking?");
});

test("anyone can read the short guides", async ({ page }, { project }) => {
  await page.goto("/help");
  await page.getByRole("link", { name: "short guides" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Short guides");
  await expectNoSidewaysScroll(page);
  await shot(page, "guides", project.name);
  await page.getByRole("link", { name: "What is a stablecoin?" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("What is a stablecoin?");
  await expect(page.getByRole("article")).toContainText("usually one US dollar");
  // Its looks come from a file that the server can read too.
  await expect(page.getByRole("article")).toHaveClass(/bg-panel/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    /made to always be worth the same/
  );
  await expectNoSidewaysScroll(page);
  await shot(page, "guide", project.name);
  const more = page.getByRole("navigation", { name: "More guides" }).getByRole("link");
  await expect(more).toHaveCount(9);
  await page.goto("/market/bitcoin");
  await page.getByRole("link", { name: "How to read a price chart" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("How to read a price chart");
  await expectNoSidewaysScroll(page);
  await more.filter({ hasText: "How to spot a crypto scam" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("How to spot a crypto scam");
  expect((await page.goto("/guides/nothing-here"))?.status()).toBe(404);
});

test("anyone can read how a country taxes crypto", async ({ page }, { project }) => {
  await page.goto("/guides");
  await page.getByRole("link", { name: "How is crypto taxed in Portugal?" }).click();
  const title = page.getByRole("heading", { level: 1 });
  await expect(title).toHaveText("How is crypto taxed in Portugal?");
  await expect(page.getByRole("article")).toContainText("taxed at 28%");
  await expect(page.getByRole("link", { name: "Check with the tax office" })).toHaveAttribute(
    "href",
    "https://www.portaldasfinancas.gov.pt"
  );
  const others = page.getByRole("navigation", { name: "Crypto taxes by country" });
  await expect(others.getByRole("link")).toHaveCount(8);
  await expectNoSidewaysScroll(page);
  await shot(page, "guide-taxes", project.name);
  await page.getByRole("navigation", { name: "More guides" }).getByRole("link").click();
  await expect(title).toHaveText("How do crypto taxes work?");
  await expect(others.getByRole("link")).toHaveCount(9);
});

test("coins of the portfolio before can't be changed while the next one loads", async ({
  page,
}) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio");
  await choosePortfolio(page, "My wallets");
  const enjin = page.getByRole("row", { name: /Enjin Coin/ });
  await expect(enjin).toBeVisible();
  // Only in the other one, so the page is done with showing all of them.
  await expect(page.getByRole("row", { name: /Solana/ })).toHaveCount(0);
  let load = () => {};
  const wait = new Promise<void>((resolve) => (load = resolve));
  await page.route(/\/api\/assets\?/, async (route) => {
    await wait;
    await route.continue();
  });
  await choosePortfolio(page, "Long term");
  await expect(page.getByText("Long term, with amounts you typed in")).toBeVisible();
  await expect(enjin).toBeVisible();
  const edit = page.getByRole("button", { name: /^Edit / });
  await expect(edit).toHaveCount(0);
  load();
  await expect(enjin).toHaveCount(0);
  await expect(edit.first()).toBeVisible();
});

test("a transaction is explained in plain words", async ({ page }, { project }) => {
  await page.goto("/market/what-is-this-transaction");
  const field = page.getByLabel("Link to the transaction");
  const answer = page.getByRole("region", { name: "The answer" });
  await page.getByRole("button", { name: "Show me an example" }).click();
  await expect(answer.getByRole("heading", { name: "Someone sent something" })).toBeVisible();
  await expect(answer).toContainText("10,000 BTC");
  await expect(answer).toContainText("Bitcoin");
  await shot(page, "transaction", project.name);

  await field.fill(`https://etherscan.io/tx/0x${"ab".repeat(32)}`);
  await expect(answer.getByText("Someone gave an app permission")).toBeVisible();
  await expect(answer.getByText("It may take all of that coin, without a limit")).toBeVisible();
  await shot(page, "transaction-permission", project.name);

  await field.fill(`https://etherscan.io/tx/0x${"cd".repeat(32)}`);
  await expect(answer.getByText("This network doesn't know that transaction")).toBeVisible();

  // The number alone could be a private key, so it goes away and is sent nowhere.
  const asked: string[] = [];
  page.on("request", (r) => asked.push(r.url()));
  await field.fill("ef".repeat(32));
  await expect(answer.getByText("Please paste the whole link")).toBeVisible();
  await expect(field).toHaveValue("");
  expect(asked.filter((url) => url.includes("efef"))).toEqual([]);
});

test("four questions lead to a wallet that fits", async ({ page }, { project }) => {
  await page.goto("/market/which-wallet");
  const answer = page.getByRole("region", { name: "The answer" });
  await expect(answer).toContainText("4 more questions");
  await page.getByLabel("A lot. Losing it would be very bad").check();
  await page.getByLabel("Keep it for years").check();
  await page.getByLabel("Only Bitcoin").check();
  await expect(answer).toContainText("One more question");
  await page.getByRole("radio", { name: "Yes", exact: true }).check();
  await expect(answer.getByRole("heading", { name: "A hardware wallet" })).toBeVisible();
  await expect(answer.getByRole("link", { name: "trezor.io" })).toBeVisible();
  await shot(page, "which-wallet", project.name);
  await page.getByRole("button", { name: "Start again" }).click();
  await expect(answer).toContainText("4 more questions");
});

test("the way off an exchange is a list to tick", async ({ page }, { project }) => {
  await page.goto("/market/move-off-exchange");
  const steps = page.getByRole("region", { name: "The steps" });
  await expect(steps).toContainText("Next: Get a wallet of your own");
  await steps.getByLabel("1. Get a wallet of your own").check();
  await expect(steps).toContainText("Next: Write down its recovery phrase on paper");
  await shot(page, "move-off-exchange", project.name);
  for (const box of await steps.getByRole("checkbox").all()) await box.check();
  await expect(steps).toContainText("All done. Your coins are yours alone now.");
});

test("coins in the wrong place, and what to do after a scam", async ({ page }, { project }) => {
  await page.goto("/market/wrong-address");
  const answer = page.getByRole("region", { name: "The answer" });
  await page.getByLabel("To an exchange, without the memo or tag").check();
  await expect(answer.getByRole("heading", { name: "Perhaps, with someone's help" })).toBeVisible();
  await expect(answer.getByRole("link", { name: "Kraken" })).toBeVisible();
  await shot(page, "wrong-address", project.name);
  await page.getByLabel("To someone who tricked me").check();
  await answer.getByRole("link", { name: "I was scammed, what now?" }).click();

  await expect(page.getByRole("heading", { name: "I was scammed, what now?" })).toBeVisible();
  await page.getByLabel("I connected my wallet to a website, or approved something there").check();
  await expect(page.getByText("Take back what you allowed.")).toBeVisible();
  await page.getByLabel("Country").selectOption("United States");
  await expect(page.getByRole("link", { name: "IC3" })).toHaveAttribute(
    "href",
    "https://www.ic3.gov/"
  );
  await shot(page, "scammed", project.name);
});

test("what a wallet asks is explained, and free coins too", async ({ page }, { project }) => {
  await page.goto("/market/wallet-asks");
  const answer = page.getByRole("region", { name: "The answer" });
  await page.getByLabel("Approve, Spending cap or Permission to use my coins").check();
  await expect(answer).toContainText("Read it closely, as this can cost you coins");
  await expect(answer).toContainText("Fine when");
  await shot(page, "wallet-asks", project.name);
  await page.getByLabel("Type in my recovery phrase or secret key").check();
  await expect(answer).toContainText("Never do this");
  await expect(answer).not.toContainText("Fine when");

  await page.getByRole("link", { name: "Is this free coin real?" }).click();
  await page.getByLabel("I have to send coins first, and get back more").check();
  await expect(answer).toContainText("This is a scam");
  await shot(page, "free-coins", project.name);
});

test("someone sees whether they could sell all of a coin", async ({ page }, { project }) => {
  await page.goto("/market/could-i-sell?coin=bitcoin");
  const answer = page.getByRole("region", { name: "The answer" });
  await expect(answer).toContainText("Yes, easily");
  await page.getByLabel("How many you have").fill("10000000000");
  await expect(answer).toContainText("Hardly");
  expect(page.url()).not.toContain("10000000000");
  await shot(page, "could-i-sell", project.name);
  await page.getByRole("link", { name: "Is this coin still alive?" }).click();
  await expect(answer.getByRole("heading", { name: "It looks alive" })).toBeVisible();
  await expect(answer).toContainText("50% below its record");
  await expect(answer).toContainText("No public code is known");
  await shot(page, "still-alive", project.name);
});

test("their own coins fill in how many they have", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/market/could-i-sell");
  await page
    .getByRole("button", { name: /^Ethereum/ })
    .last()
    .click();
  await expect(page.getByLabel("How many you have")).not.toHaveValue(/^1?$/);
  await expect(page).toHaveURL(/coin=ethereum/);
  await shot(page, "could-i-sell-own", project.name);
});

test("a backup can be tested without typing the words anywhere", async ({ page }, { project }) => {
  await page.goto("/market/test-my-backup");
  await page.getByLabel("A Ledger").check();
  const answer = page.getByRole("region", { name: "The answer" });
  await expect(answer).toContainText("Recovery Check");
  await expect(answer.getByRole("link", { name: "How Ledger explains it" })).toBeVisible();
  // There must be nothing to type them into.
  await expect(page.locator("main").getByRole("textbox")).toHaveCount(0);
  await shot(page, "test-my-backup", project.name);
});

test("the ways to another network and off an exchange", async ({ page }, { project }) => {
  await page.goto("/market/change-network");
  const answer = page.getByRole("region", { name: "The answer" });
  await page.getByLabel("Back to Ethereum", { exact: true }).check();
  await expect(answer).toContainText("Come back after the wait to collect the coins.");
  await expect(page.getByRole("link", { name: "Arbitrum" })).toBeVisible();
  await shot(page, "change-network", project.name);
  await page.goto("/market/coin-dropped");
  await page.getByLabel("I can't trade it any more, but I can still take it out").check();
  await expect(answer).toContainText("Do it this week");
  await shot(page, "coin-dropped", project.name);
});

test("a crypto ATM shows what it really keeps", async ({ page }, { project }) => {
  await page.goto("/market/crypto-atm");
  await expect(page.getByText("Stop, and hang up.")).toBeVisible();
  const answer = page.getByRole("region", { name: "The answer" });
  // One coin costs $49,300 here, so these are worth $85.
  await page.getByLabel("How many coins you get").fill("0.00172414");
  await expect(answer).toContainText("The machine keeps 15.0%");
  await expect(answer).toContainText("$85.00");
  await shot(page, "crypto-atm", project.name);
});

test("staked coins take their time to come back", async ({ page }, { project }) => {
  await page.goto("/market/unstake");
  const answer = page.getByRole("region", { name: "The answer" });
  await page.getByLabel("Cosmos (ATOM)").check();
  await expect(answer).toContainText("21 days");
  await shot(page, "unstake", project.name);
});

test("someone with the old Enjin Coin learns about the new one", async ({ page }, { project }) => {
  await page.goto("/");
  await openDemo(page);
  await page.goto("/portfolio/fixing");
  await expect(page.getByRole("heading", { name: "Do you still have the old ENJ?" })).toBeVisible();
  await shot(page, "fixing-old-coin", project.name);
  await page.getByRole("link", { name: /^How to swap it safely/ }).click();
  await expect(page).toHaveURL(/new-names#enj$/);
  await expect(page.getByRole("heading", { name: "ENJ moved" })).toBeInViewport();
  await page.goto("/portfolio/0xf629cbd94d3791c9250152bd8dfbdf380e2a3b9c");
  await expect(page.getByText("Do you still have the old ENJ?")).toBeVisible();
});

test("what to do after losing a phone, with a stuck payment, and with inherited coins", async ({
  page,
}, { project }) => {
  const answer = page.getByRole("region", { name: "The answer" });
  await page.goto("/market/lost-device");
  await page.getByLabel("My hardware wallet, such as a Ledger or Trezor").check();
  await expect(answer).toContainText("Your coins are safe for now");
  await expect(answer.getByRole("link", { name: "How Trezor explains it" })).toBeVisible();
  await shot(page, "lost-device", project.name);
  await page.goto("/market/stuck-payment");
  await page.getByLabel(/^I sent on Ethereum, Base/).check();
  await expect(answer).toContainText("Start with the oldest payment that waits");
  await shot(page, "stuck-payment", project.name);
  await page.goto("/market/inherited");
  await page.getByLabel("I found a list of 12, 20 or 24 words").check();
  await expect(answer).toContainText("Those words are the money");
  // There must be nothing to type them into.
  await expect(page.locator("main").getByRole("textbox")).toHaveCount(0);
  await shot(page, "inherited", project.name);
});

test("a promise of interest is turned into a rate a year", async ({ page }, { project }) => {
  await page.goto("/market/too-good");
  const answer = page.getByRole("region", { name: "The answer" });
  await page.getByLabel("What they promise, in percent").fill("1%");
  await expect(answer).toContainText("12.7% a year");
  await page.getByLabel("A day", { exact: true }).check();
  await expect(answer).toContainText("3,678.3% a year");
  await expect(answer).toContainText("Nobody can pay that for long.");
  await shot(page, "too-good", project.name);
  await page.getByLabel("What they promise, in percent").fill("40");
  await expect(answer).toContainText("More than a million percent a year");
});

test("sending money abroad by crypto or the usual way", async ({ page }, { project }) => {
  await page.goto("/market/send-abroad");
  const answer = page.getByRole("region", { name: "The answer" });
  // A dollar is 20 pesos here.
  await expect(answer).toContainText("this uses the average cost worldwide, 6.36%");
  await expect(answer).toContainText("3,920.40");
  await page.getByLabel(/^What arrives by a regular service, in MXN/).fill("3,960");
  await expect(answer).toContainText("more arrives by the regular transfer");
  await expect(answer).toContainText("1.0% is lost on the way");
  await shot(page, "send-abroad", project.name);
  await page.getByLabel("Their currency").selectOption("EUR");
  await expect(answer).toContainText("€");
});

test("help with someone met online, a locked account and moving abroad", async ({ page }, {
  project,
}) => {
  const answer = page.getByRole("region", { name: "The answer" });
  await page.goto("/market/met-online");
  await page.getByLabel("I put money in, and I can see my profit grow").check();
  await expect(answer).toContainText("That profit is only a number on their website");
  await expect(answer.getByRole("link", { name: "How FBI explains it" })).toBeVisible();
  await shot(page, "met-online", project.name);
  await page.goto("/market/account-locked");
  await page.getByLabel("I have to pay something to unlock it").check();
  await expect(answer).toContainText("That is a scam");
  await expect(page.getByRole("link", { name: "Complain to the CFPB" })).toBeVisible();
  await shot(page, "account-locked", project.name);
  await page.goto("/market/moving-abroad");
  await page.getByLabel("Canada", { exact: true }).check();
  await expect(answer).toContainText("Leaving counts as if you had sold");
  await shot(page, "moving-abroad", project.name);
});

test("giving coins or money to charity", async ({ page }, { project }) => {
  await page.goto("/market/give-to-charity");
  const answer = page.getByRole("region", { name: "The answer" });
  await expect(answer).toContainText("$120.00 would go to tax");
  await expect(answer).toContainText("$880.00");
  await shot(page, "give-to-charity", project.name);
  await page.getByLabel("A year or less").check();
  await expect(answer).toContainText("Wait until you had them for more than a year");
  await page.getByLabel("What you paid for them, in USD").fill("1,500");
  await expect(answer).toContainText("Sell first, and give the money");
});

test("a crypto card next to a normal one", async ({ page }, { project }) => {
  await page.goto("/market/crypto-card");
  const answer = page.getByRole("region", { name: "The answer" });
  await expect(answer).toContainText("The crypto card brings you $60.00 more a year");
  await page.getByLabel(/^Coins that go up and down/).check();
  await expect(answer).toContainText("It makes no real difference");
  await page.getByLabel(/^How far your coins are up/).fill("100");
  await expect(answer).toContainText("Your normal card is better by $450.00 a year");
  await expect(answer).toContainText("is what it costs you in a year");
  await shot(page, "crypto-card", project.name);
});

test("help with a divorce, insurance and safe accounts", async ({ page }, { project }) => {
  const answer = page.getByRole("region", { name: "The answer" });
  await page.goto("/market/divorce");
  await page.getByLabel("We are deciding who gets what").check();
  await expect(answer).toContainText("The same worth isn't always the same share");
  await shot(page, "divorce", project.name);
  await page.goto("/market/is-it-insured");
  await page.getByLabel("Dollars at an exchange").check();
  await expect(answer).toContainText("not if the exchange does");
  await shot(page, "is-it-insured", project.name);
  await page.goto("/market/secure-my-accounts");
  await page.getByLabel("Yes, or almost the same").check();
  await expect(answer).toContainText("Now give each account its own password");
  await page.getByLabel("Only with a password").check();
  await expect(answer).toContainText("Start with your email");
  await shot(page, "secure-my-accounts", project.name);
  await page
    .getByLabel(/^With a passkey/)
    .first()
    .check();
  await page.getByLabel("No, I locked it with my phone company").check();
  await page.getByLabel("No, each account has its own").check();
  await page.getByLabel("I have no account at an exchange").check();
  await expect(answer).toContainText("All four are well locked");
});

test("pay in crypto and its tax", async ({ page }, { project }) => {
  await page.goto("/market/paid-in-crypto");
  const answer = page.getByRole("region", { name: "The answer" });
  await expect(answer).toContainText("Change $300.00 into money right away");
  await expect(answer).toContainText("$350.00");
  await shot(page, "paid-in-crypto", project.name);
  await page.getByLabel(/^How far the price falls/).fill("80");
  await expect(answer).toContainText("$100.00 would be missing");
});

test("coins in a retirement account", async ({ page }, { project }) => {
  await page.goto("/market/retirement");
  const answer = page.getByRole("region", { name: "The answer" });
  await expect(answer).toContainText("The account leaves you");
  await shot(page, "retirement", project.name);
  await page.getByLabel(/^How far the price goes up a year/).fill("0");
  await expect(answer).toContainText("The account doesn't pay off with these numbers");
});

test("help with messages, tax letters and a bankrupt exchange", async ({ page }, { project }) => {
  const answer = page.getByRole("region", { name: "The answer" });
  await page.goto("/market/real-message");
  await page.getByLabel("I should move my coins to a safe wallet").check();
  await expect(answer).toContainText("That is always a scam");
  await expect(answer.getByRole("link", { name: "How Kraken explains it" })).toBeVisible();
  await shot(page, "real-message", project.name);
  await page.goto("/market/tax-letter");
  await page.getByLabel("US: Notice CP2000").check();
  await expect(answer).toContainText("It is a proposal, not a bill");
  await shot(page, "tax-letter", project.name);
  await page.goto("/market/exchange-bankrupt");
  await page.getByLabel("I have to claim my money").check();
  await expect(answer).toContainText("Do it before the last day");
  await expect(page.getByText("105% for most customers, by July 2026")).toBeVisible();
  await shot(page, "exchange-bankrupt", project.name);
});

test("giving coins to a friend, and its taxes", async ({ page }, { project }) => {
  await page.goto("/market/give-to-family");
  await page.getByLabel("They are new to crypto").check();
  await expect(page.getByRole("region", { name: "The answer" })).toContainText(
    "Set it up together"
  );
  await page.getByLabel("United States").check();
  await expect(page.getByRole("region", { name: "What it means for taxes" })).toContainText(
    "$20,000 per person in 2027"
  );
  await shot(page, "give-to-family", project.name);
});

test("crypto payments in a shop", async ({ page }, { project }) => {
  await page.goto("/market/take-crypto");
  const answer = page.getByRole("region", { name: "The answer" });
  await expect(answer).toContainText("Crypto saves you $21.50 a month");
  await expect(answer).toContainText("$36.50");
  await expect(answer).toContainText("falls by only 2.1%");
  await shot(page, "take-crypto", project.name);
  await page.getByLabel("Fee for a payment in crypto, in %").fill("5");
  await expect(answer).toContainText("Crypto doesn't save you anything");
});

test("whether to trust an exchange", async ({ page }, { project }) => {
  await page.goto("/market/trust-exchange");
  const answer = page.getByRole("region", { name: "The answer" });
  await page.getByLabel("I found it in my country's official register").check();
  await expect(answer).toContainText("Not yet");
  await expect(answer).not.toContainText("What its own website says about a license");
  await shot(page, "trust-exchange", project.name);
  await page.getByLabel("I have to pay a fee or a tax before I can take money out").check();
  await expect(answer).toContainText("Don't send any money there");
  if (project.name === "phone") await expect(page.locator('a[href="#answer"]')).toBeInViewport();
  await answer.getByRole("button", { name: "Start again" }).click();
  await expect(answer).toContainText("Tick what you know for sure");
});

test("help for a family, and kinds of orders", async ({ page }, { project }) => {
  const answer = page.getByRole("region", { name: "The answer" });
  await page.goto("/market/family-scam");
  await page.getByLabel("They don't believe me").check();
  await expect(answer).toContainText("Ask questions instead of arguing");
  await shot(page, "family-scam", project.name);
  await page.goto("/market/order-types");
  await page.getByLabel("Sell by itself if the price falls too far").check();
  await expect(answer).toContainText("Use a stop order, and know its limits");
  await shot(page, "order-types", project.name);
});

test("trading with borrowed money", async ({ page }, { project }) => {
  await page.goto("/market/borrowed-trading");
  const answer = page.getByRole("region", { name: "The answer" });
  await expect(answer).toContainText("If the price falls by 9.1%, your $1,000.00 are gone");
  await expect(answer).toContainText("$10,000.00");
  await expect(answer).toContainText("Gone at once");
  await shot(page, "borrowed-trading", project.name);
  await page.getByLabel("I think the price goes down").check();
  await expect(answer).toContainText("If the price rises by 8.9%");
  await page.getByLabel(/^How many times your money/).fill("1");
  await expect(answer).toBeHidden();
});

test("buying a house with crypto", async ({ page }, { project }) => {
  await page.goto("/market/buy-with-crypto");
  await page.getByLabel("A house, with a loan from the bank").check();
  await expect(page.getByRole("region", { name: "The answer" })).toContainText(
    "Sell early, and keep every paper"
  );
  const sell = page.getByRole("region", { name: "What you have to sell" });
  await expect(sell).toContainText("Sell coins for $54,054.05");
  await expect(sell).toContainText("Keep $4,054.05 of it for taxes");
  await shot(page, "buy-with-crypto", project.name);
  await page.getByLabel(/^How far your coins are up/).fill("0");
  await expect(sell).toContainText("No tax is due with these numbers");
});
