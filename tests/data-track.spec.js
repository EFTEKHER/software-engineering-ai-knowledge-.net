import { test, expect } from "@playwright/test";

test("Home leads to every section and lessons keep progress", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "What do you want to learn?",
  );
  const main = page.getByRole("main");
  for (const name of [
    "Python",
    "Statistics",
    "Excel",
    "Data Analyst",
    "Machine Learning",
    "Deep Learning",
    "Computer Vision",
    "MLOps",
    "SQL Server Mastery",
    "Run code",
  ])
    await expect(
      main.getByRole("link", { name: new RegExp("^" + name) }).first(),
    ).toBeVisible();

  await main
    .getByRole("link", { name: /^Machine Learning/ })
    .first()
    .click();
  await expect(page).toHaveURL(/#learn\/ml$/);
  for (const level of ["From scratch", "Intermediate", "Advanced", "Job ready"])
    await expect(
      page.getByRole("heading", { level: 2, name: level }),
    ).toBeVisible();

  await main.getByRole("link", { name: /What is machine learning/ }).click();
  await expect(page.locator(".code-output")).toContainText("orange");
  await page.getByText("Show answer").click();
  await expect(page.locator(".ask-card details")).toContainText(
    "It learns from the examples.",
  );
  await main.getByRole("link", { name: /^Next/ }).click();
  await expect(page).toHaveURL(/#learn\/ml\/2$/);
  await page.reload();
  await page.goto("/");
  await expect(page.locator(".pick-continue")).toContainText(
    "Kinds of learning",
  );
  await expect(
    main.getByRole("link", { name: /^Machine Learning/ }).first(),
  ).toContainText("1 / 35");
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
  expect(await page.locator(".data-lesson").innerText()).not.toMatch(
    /[\u0980-\u09ff]/,
  );
  await page.getByLabel("Language").selectOption("বাংলা");
  await expect(page.locator(".intuition-box p")).toHaveCount(1);
  await expect(page.locator(".intuition-box")).toContainText("ক্রমে");
});

test("Search finds data lessons and Run opens the sandbox with the code", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Search all lessons/ }).click();
  await page.getByPlaceholder(/Search \d+/).fill("overfitting");
  await page
    .locator(".search-results button", { hasText: "Machine Learning" })
    .first()
    .click();
  await expect(page).toHaveURL(/#learn\/ml\/\d+$/);
  await page.goto("/#learn/python/1");
  await page.getByRole("button", { name: /^Run it/ }).click();
  await expect(page).toHaveURL(/#sandbox$/);
  await expect(page.locator("textarea").first()).toHaveValue(/Hello, Dhaka!/);
});

test("Every section is one tap from Home and every lesson is listed", async ({
  page,
}) => {
  await page.goto("/");
  const links = await page
    .locator(".tile")
    .evaluateAll((a) => a.map((x) => x.getAttribute("href")));
  expect(links.length).toBe(77);
  expect(new Set(links).size).toBe(77);
  let lessons = 0;
  for (const hash of links.filter((x) => x.startsWith("#topic/"))) {
    await page.goto("/" + hash);
    await expect(page.locator(".siblings")).toBeVisible();
    lessons += await page.locator(".level-block li").count();
  }
  expect(lessons).toBe(471);
});

test("Closing a lesson returns to its section, and the side menu opens there", async ({
  page,
}) => {
  await page.goto("/#lesson/11/4");
  await expect(page.locator("#lesson-title")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/#topic\/docker$/);
  const menu = page.getByRole("navigation", { name: "Main" });
  await expect(
    menu.getByRole("button", { name: "Docker", exact: true }),
  ).toHaveClass("active");
  await menu.getByRole("button", { name: "Database and SQL" }).click();
  await menu.getByRole("button", { name: "SQL basics" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "SQL basics",
  );
});

test("Search finds a section by name", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Search all lessons/ }).click();
  await page.getByPlaceholder(/Search \d+/).fill("kuber");
  await page.locator(".search-results button").first().click();
  await expect(page).toHaveURL(/#topic\/kubernetes$/);
});

test("Live previews show every page and React app without errors", async ({
  page,
}) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 360, height: 740 });
  const problems = [];
  page.on("pageerror", (e) => problems.push(page.url() + " " + e.message));
  page.on(
    "console",
    (m) => m.type() === "error" && problems.push(page.url() + " " + m.text()),
  );
  let live = 0;
  for (let n = 1; n <= 31; n++) {
    await page.goto("/#learn/frontend/" + n);
    await expect(page.locator(".lesson-place")).toContainText(`${n} / 31`);
    if (!(await page.locator(".live-preview").count())) continue;
    live++;
    const body = page.frameLocator(".live-preview").locator("body");
    await expect(body, "lesson " + n).toContainText(/\w/);
    await expect
      .poll(
        () =>
          body.evaluate(
            (b) =>
              b.ownerDocument.documentElement.scrollHeight -
              b.ownerDocument.documentElement.clientHeight,
          ),
        { message: `lesson ${n} is cut` },
      )
      .toBeLessThan(5);
  }
  expect(live).toBe(22);
  expect(problems).toEqual([]);
});

test("Frontend previews react to the user", async ({ page }) => {
  const frame = page.frameLocator(".live-preview");
  await page.goto("/#learn/frontend/13");
  await frame.getByLabel("Phone").fill("017");
  await frame.getByRole("button", { name: "Send" }).click();
  await expect(frame.getByRole("status")).toContainText("11 digits");
  await page.goto("/#learn/frontend/14");
  await frame.getByRole("button", { name: "Press me" }).click();
  await expect(frame.locator("#count")).toHaveText("1");
  await page.goto("/#learn/frontend/20");
  await frame.getByRole("button", { name: "More" }).click();
  await expect(frame.getByText("40 taka")).toBeVisible();
  await page.goto("/#learn/frontend/22");
  await frame.getByLabel("Amount").fill("50");
  await frame.getByRole("button", { name: "Send" }).click();
  await expect(frame.getByText("Sent 50 taka")).toBeVisible();
  await page.goto("/#learn/frontend/30");
  await frame.getByLabel("What").fill("Rice");
  await frame.getByLabel("Taka").fill("90");
  await frame.getByRole("button", { name: "Add" }).click();
  await expect(frame.getByText("Total: 90 taka")).toBeVisible();
});

test("JavaScript lessons run in the sandbox", async ({ page }) => {
  await page.goto("/#learn/frontend/15");
  await page.getByRole("button", { name: /^Run it/ }).click();
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.locator(".sandbox")).toContainText("Tea 20");
});

test("Deep Learning ends with the research project", async ({ page }) => {
  await page.goto("/#learn/dl");
  await expect(
    page.getByRole("heading", { level: 2, name: /Research project/ }),
  ).toBeVisible();
  await page.goto("/#learn/ml");
  await expect(
    page.getByRole("heading", { level: 2, name: /Job ready/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 2, name: /Research project/ }),
  ).toHaveCount(0);
});

test("Every Angular preview starts, fits and works", async ({ page }) => {
  test.setTimeout(180000);
  await page.setViewportSize({ width: 360, height: 740 });
  const problems = [];
  page.on("pageerror", (e) => problems.push(page.url() + " " + e.message));
  page.on(
    "console",
    (m) => m.type() === "error" && problems.push(page.url() + " " + m.text()),
  );
  const frame = page.frameLocator(".live-preview");
  const button = (name) => frame.getByRole("button", { name, exact: true });
  const root = frame.locator("app-root");
  const use = {
    3: async () => {
      await frame.getByLabel("Name").fill("Nila");
      await expect(root).toContainText("Hello Nila");
      await button("Clear").click();
      await expect(root).toContainText("Hello friend");
    },
    4: async () => {
      await button("More").click();
      await expect(root).toContainText("2 cups = 40 taka");
    },
    5: async () => {
      for (let i = 0; i < 3; i++) await button("Remove").first().click();
      await expect(root).toContainText("The menu is empty.");
    },
    6: async () => {
      for (let i = 0; i < 3; i++) await button("Spend 1500").click();
      await expect(root).toContainText("500 taka (low)");
    },
    7: async () => {
      await button("Add").nth(0).click();
      await button("Add").nth(1).click();
      await expect(root).toContainText("Total: 100 taka");
    },
    8: async () => {
      await button("Tea").click();
      await button("Cake").click();
      await expect(root).toContainText("Basket: 2");
    },
    9: async () => {
      await expect(root).toContainText("Welcome");
      await frame.getByRole("link", { name: "Cake" }).click();
      await expect(root).toContainText("Item number 2");
      await frame.getByRole("link", { name: "Item 9" }).click();
      await expect(root).toContainText("Not on the menu");
    },
    10: async () => {
      await expect(root).toContainText("Coffee: 80 taka");
      await button("food").click();
      await expect(root).toContainText("Cake: 50");
      await button("broken").click();
      await expect(root).toContainText("Could not load");
    },
    11: async () => {
      await frame.getByLabel("Phone").fill("017");
      await frame.getByLabel("Cups").focus();
      await expect(root).toContainText("Write 11 digits");
      await frame.getByLabel("Phone").fill("01700000000");
      await button("Order").click();
      await expect(root).toContainText("1 cups for 01700000000");
    },
    12: async () => {
      await expect(root).toContainText("23 December 2026");
      await expect(root).toContainText("12,50,000 taka");
      await expect(root).toContainText("11.50%");
    },
    13: async () => {
      await frame.getByLabel("Note").fill("milk");
      await expect(root).toContainText("Saved: 2 times");
      await expect(root).toContainText("Open for 1 seconds");
      await button("Hide clock").click();
      await expect(root).not.toContainText("Open for");
    },
    14: async () => {
      await frame.getByLabel("Name").fill("Asha");
      await frame.getByLabel("New PIN").fill("1234");
      await frame.getByLabel("Again").fill("1235");
      await frame.getByLabel("Name").focus();
      await expect(root).toContainText("not the same");
      await frame.getByLabel("Again").fill("1234");
      await expect(root).not.toContainText("not the same"); // the button moves up now
      await page.waitForTimeout(100);
      await button("Save").click();
      await expect(root).toContainText("Saved for Asha");
    },
    15: async () => {
      await frame.getByLabel("City").pressSequentially("ku", { delay: 40 });
      await expect(root).toContainText("Kushtia");
      await expect(root).toContainText("asked the server 1 times");
    },
    16: async () => {
      await frame.getByRole("link", { name: "Account" }).click();
      await button("Log in as Asha").click();
      await expect(root).toContainText("Balance of Asha");
    },
    17: async () => {
      await button("Load balance").click();
      await expect(root).toContainText("Please log in");
      await button("Log in").click();
      await button("Load balance").click();
      await expect(root).toContainText("5000 taka");
    },
    18: async () => {
      await button("Show the chart").click();
      await expect(root).toContainText("The big chart is here");
    },
    19: async () => {
      await button("What is the fee?").click();
      await expect(root).toContainText("460 taka");
      await frame.getByLabel("Account number").pressSequentially("a1b2");
      await expect(frame.getByLabel("Account number")).toHaveValue("12");
    },
    22: async () => {
      await frame.getByLabel("To").fill("Rafi");
      await frame.getByLabel("Taka").fill("9000");
      await expect(root).toContainText("Not enough balance");
      await frame.getByLabel("Taka").fill("700");
      await expect(root).not.toContainText("Not enough balance"); // the button moves up now
      await page.waitForTimeout(100);
      await button("Next").click();
      await button("Yes, send").click();
      await expect(root).toContainText("Balance: 4300");
      await expect(root).toContainText("Rafi: 700 taka");
    },
  };
  for (let n = 2; n <= 22; n++) {
    await page.goto("/#learn/angular/" + n);
    await expect(page.locator(".lesson-place")).toContainText(`${n} / 25`);
    if (!(await page.locator(".live-preview").count())) continue;
    await expect(root, "lesson " + n).toContainText(/\w/);
    await page.waitForTimeout(700); // the page scrolls up and the frame takes its height
    await use[n]?.();
    await expect
      .poll(
        () =>
          root.evaluate(
            (b) =>
              b.ownerDocument.documentElement.scrollHeight -
              b.ownerDocument.documentElement.clientHeight,
          ),
        { message: `lesson ${n} is cut` },
      )
      .toBeLessThan(5);
  }
  expect(problems).toEqual([]);
});

test("An address changed while the page starts is not missed", async ({
  page,
}) => {
  await page.goto("/#learn/python/2");
  await page.evaluate(() => {
    window.location.hash = "#learn/python/3";
  });
  await expect(page.locator(".lesson-place")).toContainText("3 / 24");
});

test("Every learning section leads to a real project", async ({ page }) => {
  test.setTimeout(300_000);
  await page.goto("/");
  await page.locator(".tile").first().waitFor();
  const hashes = await page
    .locator(".tile")
    .evaluateAll((a) => [...new Set(a.map((x) => x.getAttribute("href")))]);
  const free = ["#sandbox", "#lab", "#notes", "#learn/projects"];
  expect(hashes.length).toBe(77);
  const missing = [];
  for (const hash of hashes.filter((h) => !free.includes(h))) {
    await page.goto("/" + hash);
    const link = page.locator("a.project-link");
    await link.waitFor({ timeout: 8000 }).catch(() => missing.push(hash));
  }
  expect(missing).toEqual([]);
  await page.goto("/#topic/git");
  await page.locator("a.project-link").click();
  await expect(page.locator("main h1").first()).toContainText(
    "Work in a team with Git",
  );
});

test("a lesson explains its code piece by piece", async ({ page }) => {
  await page.goto("/#learn/webapi/4");
  const steps = page.locator(".explain-card li");
  await expect(steps.first()).toBeVisible();
  expect(await steps.count()).toBeGreaterThan(4);
  await expect(steps.first()).toContainText("AddOpenApi");
  await expect(steps.first()).toContainText("তালিকা");
  await expect(page.locator(".topic-card")).toContainText("wrong input");
});
