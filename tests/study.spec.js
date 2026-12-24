import { test, expect } from "@playwright/test";
test("C# section opens its separate module and backend lessons load", async ({
  page,
}) => {
  await page.goto("/#software");
  const main = page.getByRole("main");
  await expect(main.getByRole("link", { name: /^C# lessons/ })).toContainText(
    "39",
  );
  await main.getByRole("link", { name: /^C# lessons/ }).click();
  await expect(page).toHaveURL(/#topic\/csharp$/);
  await main.getByRole("link", { name: /^Start ·/ }).click();
  await expect(page).toHaveURL(/#lesson\/17\/0$/);
  await expect(page.locator("#lesson-title")).toHaveText(
    "Setup & first program",
  );
  await page.goto("/#lesson/17/38");
  await expect(page.locator("#lesson-title")).toHaveText(
    "IEnumerable vs IQueryable & Deferred Execution",
  );
  await page.goto("/#lesson/18/0");
  await expect(page.locator("#lesson-title")).toHaveText(
    "Cancellation Tokens & Timeouts",
  );
});
test("C# section fits a mobile screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#topic/csharp");
  await expect(
    page.getByRole("main").getByRole("link", { name: /^Start ·/ }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({ path: "work/csharp-mobile.png", fullPage: false });
});
