import { createHash } from "node:crypto";
import { expect } from "@playwright/test";
import { expectNoSidewaysScroll, openDemo, shot, test } from "./helpers";

// The smaller browser the other tests run in never allows notifications.
test.use({ channel: "chromium" });

test("alerts can come to this device", async ({ page, context, baseURL }, { project }) => {
  await context.grantPermissions(["notifications"], { origin: baseURL });
  // The browser here has no push service, so its side of it is made up.
  const endpoint = "https://fcm.googleapis.com/fcm/send/test";
  await page.addInitScript((address) => {
    const subscription = {
      endpoint: address,
      toJSON: () => ({ endpoint: address, keys: {} }),
      unsubscribe: async () => sessionStorage.removeItem("subscribed") === undefined,
    };
    PushManager.prototype.subscribe = async () => {
      sessionStorage.setItem("subscribed", "yes");
      return subscription as unknown as PushSubscription;
    };
    PushManager.prototype.getSubscription = async () =>
      sessionStorage.getItem("subscribed") ? (subscription as unknown as PushSubscription) : null;
  }, endpoint);
  let devices: string[] = [];
  let showingAmounts: string[] = [];
  await page.route("**/api/push", async (route) => {
    const method = route.request().method();
    if (method === "POST") devices = [createHash("sha256").update(endpoint).digest("hex")];
    if (method === "DELETE") devices = [];
    if (method === "PATCH") {
      showingAmounts = route.request().postDataJSON().showsAmounts ? devices : [];
    }
    await route.fulfill({ json: { data: { publicKey: "key", devices, showingAmounts } } });
  });

  await page.goto("/");
  await openDemo(page);
  await page.goto("/alerts");
  const toggle = page.getByRole("switch", { name: "Alerts on this device" });
  await expect(toggle).not.toBeChecked();
  await toggle.click();
  await expect(toggle).toBeChecked();
  await expect(page.getByText("Alerts show up on this device")).toBeVisible();
  const amounts = page.getByRole("switch", { name: "Show amounts in notifications" });
  await expect(amounts).not.toBeChecked();
  await amounts.click();
  await expect(amounts).toBeChecked();
  await expect(page.getByText("Anyone who sees your lock screen")).toBeVisible();
  await amounts.click();
  await expect(amounts).not.toBeChecked();
  await expectNoSidewaysScroll(page);
  await shot(page, "alerts-on-device", project.name);

  // What arrives is shown by the worker, which is also there without a page.
  const browser = await context.newCDPSession(page);
  const found = new Promise<string>((resolve) =>
    browser.on("ServiceWorker.workerRegistrationUpdated", ({ registrations }) => {
      if (registrations[0]) resolve(registrations[0].registrationId);
    })
  );
  await browser.send("ServiceWorker.enable");
  await browser.send("ServiceWorker.deliverPushMessage", {
    origin: new URL(baseURL!).origin,
    registrationId: await found,
    data: JSON.stringify({ title: "ETH is above $1.00", message: "It is.", path: "/alerts" }),
  });
  const shown = () =>
    page.evaluate(async () => {
      const registration = await navigator.serviceWorker.ready;
      return (await registration.getNotifications()).map((n) => `${n.title} ${n.body}`);
    });
  await expect.poll(shown).toEqual(["ETH is above $1.00 It is."]);

  // Whoever signs in here next doesn't get them.
  await page.getByRole("button", { name: "Leave demo" }).click();
  await page.getByRole("button", { name: "Leave anyway" }).click();
  await expect.poll(() => devices).toEqual([]);
});
