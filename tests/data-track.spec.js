import { test, expect } from "@playwright/test";

test("Home leads to every section and lessons keep progress", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("What do you want to learn?");
  const main = page.getByRole("main");
  for (const name of ["Python", "Statistics", "Excel", "Data Analyst", "Machine Learning", "Deep Learning", "Computer Vision", "MLOps", "SQL Server Mastery", "Run code"])
    await expect(main.getByRole("link", { name: new RegExp("^" + name) }).first()).toBeVisible();

  await main.getByRole("link", { name: /^Machine Learning/ }).first().click();
  await expect(page).toHaveURL(/#learn\/ml$/);
  for (const level of ["From scratch", "Intermediate", "Advanced", "Job ready"])
    await expect(page.getByRole("heading", { level: 2, name: level })).toBeVisible();

  await main.getByRole("link", { name: /What is machine learning/ }).click();
  await expect(page.locator(".code-output")).toContainText("orange");
  await page.getByText("Show answer").click();
  await expect(page.locator(".ask-card details")).toContainText("It learns from the examples.");
  await main.getByRole("link", { name: /^Next/ }).click();
  await expect(page).toHaveURL(/#learn\/ml\/2$/);
  await page.reload();
  await page.goto("/");
  await expect(page.locator(".pick-continue")).toContainText("Kinds of learning");
  await expect(main.getByRole("link", { name: /^Machine Learning/ }).first()).toContainText("1 / 35");
  await page.goBack();
  await expect(page).toHaveURL(/#learn\/ml\/2$/);
});

test("Excel lessons show the sheet, formulas and results", async ({ page }) => {
  await page.goto("/#learn/excel/9");
  await expect(page.locator(".sheet .formula-cell").nth(1)).toHaveText("103");
  await expect(page.locator(".formula-list")).toContainText("MATCH");
});

test("Language choice hides the other language", async ({ page }) => {
  await page.goto("/#learn/python/8");
  await page.getByLabel("Language").selectOption("English");
  expect(await page.locator(".data-lesson").innerText()).not.toMatch(/[\u0980-\u09ff]/);
  await page.getByLabel("Language").selectOption("বাংলা");
  await expect(page.locator(".intuition-box p")).toHaveCount(1);
  await expect(page.locator(".intuition-box")).toContainText("ক্রমে");
});

test("Search finds data lessons and Run opens the sandbox with the code", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Search all lessons/ }).click();
  await page.getByPlaceholder(/Search \d+/).fill("overfitting");
  await page.locator(".search-results button", { hasText: "Machine Learning" }).first().click();
  await expect(page).toHaveURL(/#learn\/ml\/\d+$/);
  await page.goto("/#learn/python/1");
  await page.getByRole("button", { name: /^Run it/ }).click();
  await expect(page).toHaveURL(/#sandbox$/);
  await expect(page.locator("textarea").first()).toHaveValue(/Hello, Dhaka!/);
});

test("Every section is one tap from Home and every lesson is listed", async ({ page }) => {
  await page.goto("/");
  const links = await page.locator(".tile").evaluateAll((a) => a.map((x) => x.getAttribute("href")));
  expect(links.length).toBe(38);
  expect(new Set(links).size).toBe(38);
  let lessons = 0;
  for (const hash of links.filter((x) => x.startsWith("#topic/"))) {
    await page.goto("/" + hash);
    await expect(page.locator(".siblings")).toBeVisible();
    lessons += await page.locator(".level-block li").count();
  }
  expect(lessons).toBe(471);
});

test("Closing a lesson returns to its section, and the side menu opens there", async ({ page }) => {
  await page.goto("/#lesson/11/4");
  await expect(page.locator("#lesson-title")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/#topic\/docker$/);
  const menu = page.getByRole("navigation", { name: "Main" });
  await expect(menu.getByRole("button", { name: "Docker", exact: true })).toHaveClass("active");
  await menu.getByRole("button", { name: "Database and SQL" }).click();
  await menu.getByRole("button", { name: "SQL basics" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("SQL basics");
});

test("Search finds a section by name", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Search all lessons/ }).click();
  await page.getByPlaceholder(/Search \d+/).fill("kuber");
  await page.locator(".search-results button").first().click();
  await expect(page).toHaveURL(/#topic\/kubernetes$/);
});
