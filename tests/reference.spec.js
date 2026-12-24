import { test, expect } from "@playwright/test";
const level = (page, name) =>
  page.locator(".lesson-tabs").getByRole("button", { name }).click();
// The deeper reference starts on the Intermediate page.
const open = async (page, m, t) => {
  await page.goto(`/#lesson/${m}/${t}`, { waitUntil: "domcontentloaded" });
  await level(page, /^Intermediate/);
  await expect(page.locator(".reference-banner")).toBeAttached();
};
test("Every module loads its expanded chapter with multiple worked examples", async ({
  page,
}) => {
  test.setTimeout(90000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (let m = 0; m < 17; m++) {
    await open(page, m, 0);
    await expect(page.locator(".reference-example").first()).toBeAttached();
    await expect(page.locator(".reference-prose").nth(1)).toBeAttached();
    await expect(
      page.locator(".reference-prose .bn-text").first(),
    ).toBeAttached();
  }
  expect(errors).toEqual([]);
});
test("Expanded SQL query runs and the LINQ companion has its own fixture", async ({
  page,
}) => {
  await open(page, 2, 1);
  const sql = page
    .locator(".reference-example")
    .filter({
      has: page.getByRole("button", { name: "Run SQL / চালান", exact: true }),
    })
    .first();
  await sql
    .getByRole("button", { name: "Run SQL / চালান", exact: true })
    .click();
  await expect(sql.locator(".sql-output")).toContainText(/row/);
  await level(page, /^Advanced/);
  await expect(
    page.locator(".reference-example").filter({ hasText: "record Employee" }),
  ).toHaveCount(1);
});
test("Reference code search and chapter contents controls work", async ({
  page,
}) => {
  await open(page, 3, 5);
  await page.getByLabel("Find within reference").fill("UpperBound");
  await expect(page.locator(".reference-example")).toHaveCount(1);
  await expect(page.locator(".reference-example")).toContainText("UpperBound");
  await page.getByRole("button", { name: "Clear", exact: true }).click();
  await expect(page.locator("#ref-mechanism")).toContainText(
    "shrinking interval",
  );
  await level(page, /^Advanced/);
  await expect(page.locator("#ref-mechanism")).toHaveCount(0);
  await page.locator(".interview-box summary").click();
  await expect(page.locator(".interview-box details p").first()).toBeVisible();
});
test("Every lesson has its own content on all three levels", async ({
  page,
}) => {
  test.setTimeout(240000);
  const curriculum = JSON.parse(
    (await import("node:fs")).readFileSync("src/curriculum.json", "utf8"),
  );
  const problems = [];
  for (const m of curriculum)
    for (const t of [0, 5, m.topics.length - 1]) {
      await page.goto(`/#lesson/${m.id}/${t}`, {
        waitUntil: "domcontentloaded",
      });
      await expect(page.locator("#lesson-title")).toHaveText(m.topics[t]);
      const seen = new Set();
      for (const name of [/^Beginner/, /^Intermediate/, /^Advanced/]) {
        await level(page, name);
        if (name.source !== "^Beginner")
          await expect(
            page.locator(".reference-example").first(),
          ).toBeAttached();
        const texts = await page
          .locator(
            ".lesson-content .reader-section p, .reference-prose p, .reference-example pre code",
          )
          .allInnerTexts();
        const long = texts.map((x) => x.trim()).filter((x) => x.length > 60);
        if (
          name.source === "^Advanced" &&
          !(await page.locator(".interview-box").count())
        )
          problems.push(`${m.id}/${t}: no interview question`);
        if (!long.length) problems.push(`${m.id}/${t} ${name}: empty`);
        for (const x of new Set(long)) {
          if (seen.has(x))
            problems.push(`${m.id}/${t} ${name}: repeats "${x.slice(0, 50)}"`);
          seen.add(x);
        }
      }
    }
  expect(problems).toEqual([]);
});
test("Markdown chapter download and related-topic links work", async ({
  page,
}) => {
  await open(page, 3, 5);
  const download = page.waitForEvent("download");
  await page.getByLabel("Download reference chapter", { exact: true }).click();
  expect((await download).suggestedFilename()).toBe(
    "Binary-Search-reference.md",
  );
  const related = page.locator(".reference-connections>div a").first();
  const title = await related.innerText();
  await related.click();
  await expect(page.locator("#lesson-title")).toHaveText(title.trim());
  await expect(page.locator("#start")).toBeAttached();
});
test("Expanded reference supports Bangla mode and mobile width", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, 3, 5);
  await page.getByLabel("Lesson language").selectOption("বাংলা");
  await level(page, /^Beginner/);
  await expect(page.locator(".analogy-box")).toContainText(/[ঀ-৿]/);
  await expect(page.locator("#lesson-title ~ #start h2")).toHaveText(
    "সহজ কথায়",
  );
  expect(
    await page
      .locator(".rich-reader")
      .evaluate((e) => e.scrollWidth <= e.clientWidth),
  ).toBe(true);
  await level(page, /^Intermediate/);
  await page.waitForTimeout(400);
  await expect(page.locator(".reference-banner")).toBeInViewport();
});

test("All backend topics provide runnable C# starters and beginner steps", async ({
  page,
}) => {
  test.setTimeout(90000);
  for (let t = 0; t < 20; t++) {
    await open(page, 7, t);
    await expect(page.locator(".reference-example").nth(1)).toBeAttached();
    await expect(page.locator(".backend-reading-steps li")).toHaveCount(4);
    await expect(page.locator(".backend-example-setup").first()).toContainText(
      "dotnet new console",
    );
    await expect(
      page.locator(".backend-expected-output").first(),
    ).toBeAttached();
    await page.evaluate(() =>
      document
        .querySelectorAll(".backend-expected-output")
        .forEach((d) => (d.open = true)),
    );
    await expect(
      page
        .locator(".backend-expected-output")
        .filter({ hasText: "All checks passed" })
        .first(),
    ).toBeVisible();
  }
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page
      .locator(".rich-reader")
      .evaluate((e) => e.scrollWidth <= e.clientWidth),
  ).toBe(true);
});

test("Backend chapter export includes local setup and bilingual steps", async ({
  page,
}) => {
  await open(page, 7, 11);
  const pending = page.waitForEvent("download");
  await page.getByLabel("Download reference chapter", { exact: true }).click();
  const download = await pending;
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  const markdown = Buffer.concat(chunks).toString("utf8");
  expect(markdown).toContain("dotnet new web -n TeaApi");
  expect(markdown).toContain("All checks passed");
  expect(markdown).toContain("ধাপে ধাপে করুন");
});
