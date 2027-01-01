import { expect } from "@playwright/test";
import { expectNoSidewaysScroll, openDemo, shot, test } from "./helpers";

test("Folioheron can be installed", async ({ page, request }, { project }) => {
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest).toMatchObject({ start_url: "/", display: "standalone", lang: "en" });
  for (const { src } of manifest.icons) expect((await request.get(src)).ok(), src).toBe(true);
  for (const { url } of manifest.shortcuts) expect((await request.get(url)).ok(), url).toBe(true);
  const spanish = await request.get("/manifest.webmanifest", {
    headers: { "accept-language": "es-MX" },
  });
  expect((await spanish.json()).lang).toBe("es");

  await page.goto("/help");
  const card = page.locator("section", { hasText: "there's no app store involved" }).last();
  await expect(card.getByRole("listitem").first()).toBeVisible();
  await expectNoSidewaysScroll(page);
  await card.scrollIntoViewIfNeeded();
  await shot(page, "install-steps", project.name);

  // The browser here never offers it by itself, so its side of it is made up.
  await page.evaluate(() => {
    const offer = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
      prompt: async () => {
        window.dispatchEvent(new Event("appinstalled"));
        return { outcome: "accepted" };
      },
    });
    window.dispatchEvent(offer);
  });
  await page.getByRole("button", { name: "Install Folioheron" }).click();
  await expect(page.getByText("Folioheron is installed.")).toBeVisible();
});

test("the installed Folioheron says so when there is no internet", async ({
  page,
  context,
}, info) => {
  // Only what is installed opens without a browser around it.
  await page.addInitScript(() => {
    const real = window.matchMedia.bind(window);
    window.matchMedia = (query) =>
      query.includes("standalone") ? ({ matches: true } as MediaQueryList) : real(query);
  });
  await page.goto("/");
  await openDemo(page);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    while (!navigator.serviceWorker.controller) await new Promise((r) => setTimeout(r, 50));
  });
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "Your data" })).toBeVisible();
  await expect(page.getByText("there's no app store involved")).toHaveCount(0);

  await context.setOffline(true);
  await page.goto("/portfolio");
  await expect(page.getByRole("heading", { name: "No internet connection" })).toBeVisible();
  await expectNoSidewaysScroll(page);
  await shot(page, "offline", info.project.name);
  await context.setOffline(false);
  await page.getByRole("link", { name: /Try again/ }).click();
  await expect(page.getByRole("heading", { name: "Portfolio", level: 1 })).toBeVisible();
});
