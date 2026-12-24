import { expect, Till, test } from "./till.js";

test("works without internet", async ({ till, page, context }) => {
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); // now the service worker is in charge
  await context.setOffline(true);
  await page.reload();
  await till.add("Tea");
  await till.pay(200);
  await expect(till.message).toHaveText("Give back: 80 ৳");
});

test("two tabs show the same", async ({ till, context }) => {
  const second = await new Till(await context.newPage()).open();
  await till.add("Soap");
  await till.pay();
  await expect(second.today).toHaveText("Today: 1 sales, 55 ৳");
});

test("opens with damaged data", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("cashdesk", "{broken"));
  const till = await new Till(page).open();
  await till.add("Tea");
  await expect(till.total).toHaveText("120 ৳");
});

test("a new day begins at zero", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-24T23:50:00+06:00") });
  const till = await new Till(page).open();
  await till.add("Tea");
  await till.pay();
  await expect(till.today).toContainText("1 sales");
  await page.clock.fastForward("20:00");
  await page.reload();
  await expect(till.today).toHaveText("Today: 0 sales, 0 ৳");
});
