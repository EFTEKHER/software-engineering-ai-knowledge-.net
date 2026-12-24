const r = String.raw;
export default {
  basic: [
["Your first browser test · প্রথম browser test","A program opens a real browser, clicks like a customer and compares what it sees. Playwright is the most used new tool for it.","এক program আসল browser খোলে, customer-এর মতো click করে, আর যা দেখে মেলায়। নতুনদের মধ্যে Playwright সবচেয়ে ব্যবহৃত।","A robot that shops in your store every night and rings you if something is wrong.","প্রতি রাতে আপনার দোকানে কেনে, ভুল হলে ফোন করে এমন robot।",r`// === tests/shop.spec.js
import { expect, test } from "@playwright/test";

test("a customer buys tea and gets change", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^Tea/ }).click();
  await expect(page.getByRole("status")).toHaveText("120 ৳");

  await page.getByLabel("Money given").fill("500");
  await page.getByRole("button", { name: "Pay" }).click();

  await expect(page.getByRole("alert")).toHaveText("Give back: 380 ৳");
  await expect(page.getByText("Today: 1 sales, 120 ৳")).toBeVisible();
});

test("without goods nobody can pay", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Pay" })).toBeDisabled();
});

// === playwright.config.js
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  use: { baseURL: "http://localhost:5000" },
  webServer: { command: "npx http-server ../cashdesk -p 5000", url: "http://localhost:5000", reuseExistingServer: true },
});`,"Testing everything through the browser. These tests are slow. Rules belong into unit tests, only the important ways into the browser.","সব browser দিয়ে test করা। এগুলো ধীর। নিয়ম unit test-এ, শুধু জরুরি পথ browser-এ।","Playwright or Selenium?","Playwright, না Selenium?","New project: Playwright, it waits by itself and brings its browsers along. Selenium is older, knows every language and browser, and stands in many companies. This course shows both.","নতুন project: Playwright, নিজেই অপেক্ষা করে আর browser সাথে আনে। Selenium পুরোনো, সব ভাষা ও browser চেনে, অনেক company-তে আছে। এই course-এ দুটোই আছে।",{"lang": "javascript", "noTry": 1, "note": ["Start: npm init playwright@latest. The app under test is the cash desk from the JavaScript section, samples/cashdesk. Watch the browser with: npx playwright test --ui", "শুরু: npm init playwright@latest। যাকে test করছি সেটা JavaScript section-এর cash desk, samples/cashdesk। Browser দেখতে: npx playwright test --ui"], "check": "from e2e_lab import *\nplaywright()"}],
["Finding things on the page · পাতায় জিনিস খোঁজা","Search as a person would: by role, label or text. Long CSS paths break at the next change of design.","মানুষের মতো খুঁজুন: role, label বা লেখা দিয়ে। লম্বা CSS পথ design বদলালেই ভাঙে।","\"The blue house next to the school\", and not \"the 4th house from the corner\".","\"স্কুলের পাশের নীল বাড়ি\", \"মোড় থেকে 4 নম্বর বাড়ি\" নয়।",r`// === tests/find.spec.js
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => page.goto("/"));

test("by role and name", async ({ page }) => {
  await expect(page.getByRole("heading", { name: "Our dishes" })).toBeVisible();
  await expect(page.getByRole("row")).toHaveCount(4);
  await expect(page.getByRole("link", { name: "Help" })).toHaveAttribute("href", "/help");
});

test("inside one row", async ({ page }) => {
  const kacchi = page.getByRole("row").filter({ hasText: "Kacchi" });
  await kacchi.getByRole("button", { name: "Add" }).click();
  await expect(kacchi.getByRole("cell").last()).toHaveText("1");
});

test("form fields by their label", async ({ page }) => {
  await page.getByLabel("Table").selectOption("Window");
  await page.getByLabel("With tea").check();
  await page.getByPlaceholder("Any wish?").fill("less salt");
  await expect(page.getByTestId("summary")).toHaveText("Window, tea, less salt");
});

test("two fit: Playwright asks which one", async ({ page }) => {
  await expect(async () => page.getByRole("button", { name: "Add" }).click({ timeout: 500 })).rejects.toThrow(/strict mode violation.*3 elements/s);
});

<!-- === web/index.html -->
<!doctype html><meta charset="utf-8"><title>Dishes</title>
<h1>Our dishes</h1> <a href="/help">Help</a>
<table>
  <tr><th>Dish</th><th></th><th>Count</th></tr>
  <tr><td>Kacchi</td><td><button>Add</button></td><td>0</td></tr>
  <tr><td>Bhuna khichuri</td><td><button>Add</button></td><td>0</td></tr>
  <tr><td>Fuchka</td><td><button>Add</button></td><td>0</td></tr>
</table>
<label>Table <select id="t"><option>Door<option>Window</select></label>
<label><input type="checkbox" id="c"> With tea</label> <input id="w" placeholder="Any wish?"> <p data-testid="summary"></p>
<script>
  document.querySelector("table").onclick = (e) => { if (e.target.matches("button")) e.target.closest("tr").lastElementChild.textContent++; };
  oninput = () => (document.querySelector("p").textContent = ${"`"}${"$"}{t.value}, ${"$"}{c.checked ? "tea" : "no tea"}, ${"$"}{w.value}${"`"});
</script>`,"div > div:nth-child(3) > button. Nobody knows what that is, and tomorrow it is something else.","div > div:nth-child(3) > button। কেউ জানে না এটা কী, আর কাল অন্য কিছু।","And if there is no good name?","ভালো নাম না থাকলে?","Often the page is then also bad for blind people. Repair the page, or add data-testid.","প্রায়ই পাতাটা তখন অন্ধ মানুষের জন্যও খারাপ। পাতা ঠিক করুন, বা data-testid দিন।",{"lang": "javascript", "noTry": 1, "check": "from e2e_lab import *\nplaywright()"}],
["Checks that wait · অপেক্ষা করা যাচাই","Pages change late. expect with a locator tries again and again until it fits. Never write fixed pauses.","পাতা দেরিতে বদলায়। locator-সহ expect না মেলা পর্যন্ত বারবার চেষ্টা করে। বাঁধা বিরতি কখনো লিখবেন না।","Waiting for the bus: you look until it comes, and not exactly five minutes with closed eyes.","Bus-এর অপেক্ষা: আসা পর্যন্ত তাকান, চোখ বুজে ঠিক পাঁচ মিনিট নয়।",r`// === tests/wait.spec.js
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => page.goto("/"));

test("the answer comes late", async ({ page }) => {
  await page.getByRole("button", { name: "Order" }).click();
  await expect(page.getByText("One moment")).toBeVisible();
  await expect(page.getByRole("status")).toHaveText(/Order \d+ is on its way/);
  await expect(page.getByText("One moment")).toBeHidden();
});

test("a list grows", async ({ page }) => {
  await expect(page.getByRole("listitem")).toHaveCount(3);
  await expect(page.getByRole("listitem")).toHaveText(["Rice", "Oil", /^Tea/]);
});

test("a button that becomes ready", async ({ page }) => {
  await page.getByRole("button", { name: "Ready soon" }).click();        // waits until it can be clicked
  await expect(page).toHaveURL(/#clicked$/);
});

test("anything else: ask again and again", async ({ page }) => {
  await expect.poll(() => page.evaluate(() => window.score), { message: "score rises" }).toBeGreaterThan(5);
  await expect(async () => {
    const [a, b] = [await page.evaluate(() => window.score), 3];
    expect(a).toBeGreaterThan(b);
  }).toPass();
});

test("several checks, see all mistakes at once", async ({ page }) => {
  await expect.soft(page).toHaveTitle("Waiting room");
  await expect.soft(page.getByRole("heading")).toHaveCSS("font-size", "24px");
});

<!-- === web/index.html -->
<!doctype html><title>Waiting room</title><style>h1 { font-size: 24px }</style>
<h1>Waiting room</h1> <button id="o">Order</button> <button id="r" disabled>Ready soon</button>
<p id="m" hidden>One moment</p> <p role="status"></p> <ul></ul>
<script>
  o.onclick = () => { m.hidden = false; setTimeout(() => { m.hidden = true; document.querySelector("[role=status]").textContent = "Order 7 is on its way"; }, 700); };
  setTimeout(() => (r.disabled = false), 600); r.onclick = () => (location.hash = "clicked");
  ["Rice", "Oil", "Tea, green"].forEach((x, i) => setTimeout(() => document.querySelector("ul").append(Object.assign(document.createElement("li"), { textContent: x })), 200 * i));
  window.score = 0; setInterval(() => window.score++, 50);
</script>`,"expect(await page.textContent(...)).toBe(...). That looks only once. Write await expect(locator).toHaveText(...).","expect(await page.textContent(...)).toBe(...)। এটা একবারই দেখে। লিখুন await expect(locator).toHaveText(...)।","How long does it wait?","কতক্ষণ অপেক্ষা করে?","Five seconds, adjustable for each line or in the config.","পাঁচ সেকেন্ড, প্রতি লাইনে বা config-এ বদলানো যায়।",{"lang": "javascript", "noTry": 1, "check": "from e2e_lab import *\nplaywright()"}],
["Selenium: the first test in Python · Selenium: Python-এ প্রথম test","Selenium has been driving browsers for over twenty years. find_element, click, send_keys: you do each step yourself.","Selenium বিশ বছরের বেশি browser চালাচ্ছে। find_element, click, send_keys: প্রতি ধাপ নিজে করেন।","A car with a gear stick. More to do, and you find it in every garage.","গিয়ারওয়ালা গাড়ি। কাজ বেশি, কিন্তু সব garage-এ পাওয়া যায়।",r`# === test_shop.py
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys

options = webdriver.ChromeOptions()
options.add_argument("--headless=new")                       # without a window; delete the line to watch
driver = webdriver.Chrome(options=options)
try:
    driver.implicitly_wait(0)                                # we wait on purpose, see the next lesson
    driver.get("http://localhost:5000/")
    print("title:", driver.title)

    tea = driver.find_element(By.CSS_SELECTOR, "[data-add=tea]")
    tea.click()
    driver.find_element(By.CSS_SELECTOR, "[data-add=tea]").click()
    print("sum:", driver.find_element(By.ID, "total").text)

    given = driver.find_element(By.ID, "given")
    given.send_keys("500", Keys.ENTER)
    message = driver.find_element(By.ID, "message").text
    print("page says:", message)
    assert message == "Give back: 260 ৳", message

    print("products:", len(driver.find_elements(By.CLASS_NAME, "product")))
    print("browser:", driver.capabilities["browserName"], "| window:", driver.get_window_size()["width"] > 0)
finally:
    driver.quit()`,"Forgetting driver.quit(). After a hundred tests a hundred browsers are still open.","driver.quit() ভুলে যাওয়া। একশো test পরে একশো browser খোলা।","Which language?","কোন ভাষা?","Java, C#, Python, JavaScript, Ruby. The commands are the same everywhere, only the writing changes.","Java, C#, Python, JavaScript, Ruby। Command সব জায়গায় এক, শুধু লেখার ধরন আলাদা।",{"lang": "python", "noTry": 1, "note": ["pip install selenium pytest. Chrome must be installed, the driver for it is fetched by Selenium itself.", "pip install selenium pytest। Chrome install থাকতে হবে, driver Selenium নিজেই আনে।"], "check": "from e2e_lab import *\nselenium()"}],
  ],
  mid: [
["Selenium: waiting and pytest · Selenium: অপেক্ষা ও pytest","WebDriverWait asks again until a condition is true. A pytest fixture opens and closes the browser.","WebDriverWait শর্ত সত্যি না হওয়া পর্যন্ত আবার জিজ্ঞেস করে। pytest fixture browser খোলে আর বন্ধ করে।","A waiter who keeps looking over: \"ready to order?\"","বারবার তাকানো waiter: \"order দেবেন?\"",r`# === conftest.py
import pytest
from selenium import webdriver
from selenium.webdriver.support.ui import WebDriverWait

@pytest.fixture
def driver():
    options = webdriver.ChromeOptions()
    options.add_argument("--headless=new")
    d = webdriver.Chrome(options=options)
    d.get("http://localhost:5000/")
    yield d                                                    # here the test runs
    d.quit()

@pytest.fixture
def wait(driver): return WebDriverWait(driver, 5, poll_frequency=0.1)

# === test_shop.py
import pytest
from selenium.common.exceptions import TimeoutException
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as see

ORDER, STATUS, MOMENT = (By.ID, "o"), (By.CSS_SELECTOR, "[role=status]"), (By.ID, "m")

def test_the_answer_comes_late(driver, wait):
    wait.until(see.element_to_be_clickable(ORDER)).click()
    wait.until(see.text_to_be_present_in_element(STATUS, "on its way"))
    wait.until(see.invisibility_of_element_located(MOMENT))

def test_own_condition(driver, wait):
    names = wait.until(lambda d: len(e := d.find_elements(By.TAG_NAME, "li")) == 3 and [x.text for x in e])
    assert names == ["Rice", "Oil", "Tea"]

def test_what_never_comes(driver, wait):
    with pytest.raises(TimeoutException):
        type(wait)(driver, 0.5).until(see.title_is("Another page"), "title is wrong")

@pytest.mark.parametrize("width,columns", [(400, 1), (1000, 3)])
def test_phone_and_computer(driver, width, columns):
    driver.set_window_size(width, 700)
    css = driver.find_element(By.TAG_NAME, "ul").value_of_css_property("grid-template-columns")
    assert len(css.split()) == columns

<!-- === web/index.html -->
<!doctype html><title>Waiting room</title>
<style>ul { display: grid; grid-template-columns: 1fr } @media (min-width: 700px) { ul { grid-template-columns: 1fr 1fr 1fr } }</style>
<button id="o" disabled>Order</button> <p id="m" hidden>One moment</p> <p role="status"></p> <ul></ul>
<script>
  setTimeout(() => (o.disabled = false), 400);
  o.onclick = () => { m.hidden = false; setTimeout(() => { m.hidden = true; document.querySelector("[role=status]").textContent = "Order 7 is on its way"; }, 500); };
  ["Rice", "Oil", "Tea"].forEach((x, i) => setTimeout(() => document.querySelector("ul").append(Object.assign(document.createElement("li"), { textContent: x })), 200 * i));
</script>`,"Mixing implicitly_wait with WebDriverWait. The times add up strangely. Take only the second one.","implicitly_wait আর WebDriverWait মেশানো। সময় অদ্ভুতভাবে যোগ হয়। শুধু দ্বিতীয়টা নিন।","And time.sleep(3)?","আর time.sleep(3)?","Never. See the lesson on checks that wait.","কখনো না। অপেক্ষা করা যাচাইয়ের lesson দেখুন।",{"lang": "python", "noTry": 1, "check": "from e2e_lab import *\nselenium(\"pytest -v\")"}],
["Page objects: one place for each page · Page object: প্রতি পাতার এক জায়গা","Put the buttons of a page into a class. Tests then speak the language of the shop, and a new design changes only one file.","পাতার button-গুলো এক class-এ রাখুন। Test তখন দোকানের ভাষায় কথা বলে, আর নতুন design-এ শুধু এক file বদলায়।","A remote control. You press \"louder\" and do not know the wires inside.","Remote control। \"আওয়াজ বাড়াও\" চাপেন, ভেতরের তার জানেন না।",r`// === tests/till.js
import { test as base } from "@playwright/test";

export class Till {
  constructor(page) {
    this.page = page;
    this.total = page.locator("#total");
    this.message = page.getByRole("alert");
    this.today = page.locator("#today");
    this.payButton = page.getByRole("button", { name: /^(Pay|টাকা নিন)$/ });
  }
  async open() { await this.page.goto("/"); return this; }
  async add(name, times = 1) {
    for (let i = 0; i < times; i++) await this.page.getByLabel("Products").getByRole("button", { name }).click();
  }
  async less(name) { await this.page.getByRole("button", { name: ${"`"}One ${"$"}{name} less${"`"} }).click(); }
  async pay(given) {
    if (given !== undefined) await this.page.getByLabel("Money given").fill(String(given));
    await this.payButton.click();
  }
}
export const test = base.extend({ till: async ({ page }, use) => use(await new Till(page).open()) });
export { expect } from "@playwright/test";

// === tests/sale.spec.js
import { expect, test } from "./till.js";

test("five percent off from 1000 taka", async ({ till, page }) => {
  await till.add("Oil", 5);
  await expect(till.total).toHaveText("950 ৳");
  await till.add("Soap");
  await expect(page.getByText("Discount -50 ৳")).toBeVisible();
  await expect(till.total).toHaveText("955 ৳");
});

test("too little money", async ({ till }) => {
  await till.add("Rice");
  await till.pay(50);
  await expect(till.message).toHaveText("Not enough money");
  await expect(till.today).toContainText("0 sales");
});

test("sales survive a new start", async ({ till, page }) => {
  await till.add("Tea");
  await till.pay();
  await page.reload();
  await expect(till.today).toContainText("1 sales, 120 ৳");
});`,"Checks inside the page object. It does things and tells things, the test decides what is right.","Page object-এর ভেতরে যাচাই। সে করে আর বলে, কোনটা ঠিক তা test ঠিক করে।","From how many tests on is it worth it?","কত test থেকে কাজে আসে?","As soon as the same search stands in a third place.","একই খোঁজা তৃতীয় জায়গায় লেখা হলেই।",{"lang": "javascript", "noTry": 1, "check": "from e2e_lab import *\nplaywright()"}],
["Play the server · Server সেজে খেলা","page.route catches requests and answers itself. So you test the error, the empty list and the slow line without a real server.","page.route request ধরে নিজেই উত্তর দেয়। তাই আসল server ছাড়াই error, খালি তালিকা আর ধীর লাইন test করা যায়।","A flight simulator. One practises the engine failure without falling down.","Flight simulator। না পড়েও engine বন্ধ হওয়া অনুশীলন।",r`// === tests/server.spec.js
import { expect, test } from "@playwright/test";

const answer = (page, options) => page.route("**/api/orders*", (route) => route.fulfill(options));

test("shows what the server sends", async ({ page }) => {
  await answer(page, { json: [{ id: 1, who: "Asha", taka: 120 }, { id: 2, who: "<b>Babul</b>", taka: 90 }] });
  await page.goto("/");
  await expect(page.getByRole("listitem")).toHaveText(["Asha: 120", "<b>Babul</b>: 90"]);
});

for (const [name, options, text] of [
  ["empty list", { json: [] }, "No orders yet"],
  ["server error", { status: 500 }, "The kitchen does not answer"],
  ["not logged in", { status: 401 }, "Please log in"],
]) {
  test(name, async ({ page }) => {
    await answer(page, options);
    await page.goto("/");
    await expect(page.getByRole("status")).toHaveText(text);
  });
}

test("no line at all, then it works again", async ({ page }) => {
  await page.route("**/api/orders*", (r) => r.abort());
  await page.goto("/");
  await expect(page.getByRole("status")).toHaveText("No internet");
  await page.unroute("**/api/orders*");
  await answer(page, { json: [{ id: 1, who: "Asha", taka: 5 }] });
  await page.getByRole("button", { name: "Again" }).click();
  await expect(page.getByRole("listitem")).toHaveCount(1);
});

test("sends the right thing, and only once", async ({ page }) => {
  const sent = [];
  await page.route("**/api/orders*", async (r) => {
    if (r.request().method() === "POST") { sent.push(r.request().postDataJSON()); await new Promise((x) => setTimeout(x, 200)); return r.fulfill({ status: 201, json: {} }); }
    return r.fulfill({ json: [] });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Order tea" }).dblclick();
  await expect(page.getByRole("button", { name: "Order tea" })).toBeEnabled();
  expect(sent).toEqual([{ what: "tea", taka: 15 }]);
});

<!-- === web/index.html -->
<!doctype html><meta charset="utf-8"><title>Orders</title>
<button id="again">Again</button> <button id="tea">Order tea</button> <p role="status"></p> <ul></ul>
<script>
  const say = (t) => (document.querySelector("p").textContent = t), ul = document.querySelector("ul");
  async function load() {
    say("Loading"); ul.replaceChildren();
    let r; try { r = await fetch("/api/orders?day=today"); } catch { return say("No internet"); }
    if (r.status === 401) return say("Please log in");
    if (!r.ok) return say("The kitchen does not answer");
    const list = await r.json();
    say(list.length ? "" : "No orders yet");
    ul.append(...list.map((o) => Object.assign(document.createElement("li"), { textContent: ${"`"}${"$"}{o.who}: ${"$"}{o.taka}${"`"} })));
  }
  again.onclick = load;
  tea.onclick = async () => { tea.disabled = true; await fetch("/api/orders", { method: "POST", body: JSON.stringify({ what: "tea", taka: 15 }) }); tea.disabled = false; };
  load();
</script>`,"Faking everything everywhere. One test at least must go through the real server.","সব জায়গায় সব নকল। অন্তত এক test আসল server দিয়ে যেতে হবে।","Can I see what the page sends?","পাতা কী পাঠায় দেখতে পারি?","Yes. waitForRequest and waitForResponse give you the whole request.","হ্যাঁ। waitForRequest আর waitForResponse পুরো request দেয়।",{"lang": "javascript", "noTry": 1, "check": "from e2e_lab import *\nplaywright()"}],
["Many browsers, phones and languages · অনেক browser, phone ও ভাষা","The same tests run in Chrome, Firefox and Safari's engine, as a phone, in Bangla, in the dark. You only write a list.","একই test চলে Chrome, Firefox আর Safari-র engine-এ, phone হিসেবে, বাংলায়, অন্ধকারে। আপনি শুধু তালিকা লেখেন।","One dress, tried on by five different people.","এক জামা, পাঁচ আলাদা মানুষ পরে দেখে।",r`// === playwright.config.js
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  use: { baseURL: "http://localhost:5000" },
  projects: [
    { name: "chrome", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
    { name: "small phone, dark", use: { ...devices["Desktop Chrome"], viewport: { width: 320, height: 568 }, colorScheme: "dark" } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },          // npx playwright install firefox webkit
    // { name: "safari", use: { ...devices["iPhone 15"] } },
  ],
});

// === tests/everywhere.spec.js
import { expect, test } from "@playwright/test";

test("fits without scrolling sideways", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^Oil/ }).click();
  const tooWide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(tooWide).toBeLessThanOrEqual(0);
  await expect(page.getByRole("button", { name: "Pay" })).toBeInViewport();
});

test("a thumb can hit every button", async ({ page, isMobile }) => {
  test.skip(!isMobile, "only for phones");
  await page.goto("/");
  for (const b of await page.getByLabel("Products").getByRole("button").all()) {
    const { width, height } = await b.boundingBox();
    expect(Math.min(width, height)).toBeGreaterThanOrEqual(44);
  }
});

test("prices in Bangla", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /বাংলা/ }).click();
  await page.getByRole("button", { name: /^চা\s/ }).click();
  await expect(page.locator("#total")).toHaveText("১২০ ৳");
});`,"Running everything everywhere on each push. Take one browser for each push, all of them at night.","প্রতি push-এ সব জায়গায় সব চালানো। প্রতি push-এ এক browser, রাতে সব।","Is a phone in Playwright a real phone?","Playwright-এর phone কি আসল?","No, a small window with touch and the right name. For real devices there are services such as BrowserStack.","না, touch আর ঠিক নামসহ ছোট window। আসল device-এর জন্য BrowserStack-এর মতো service আছে।",{"lang": "javascript", "noTry": 1, "check": "from e2e_lab import *\nplaywright()"}],
["Log in only once · একবারই login","Logging in before each test costs minutes. Do it once, save the state, all others start already logged in.","প্রতি test-এর আগে login-এ মিনিট যায়। একবার করুন, অবস্থা রাখুন, বাকিরা login অবস্থাতেই শুরু করে।","A festival band. Bought once, then you walk through every gate.","উৎসবের band। একবার কেনা, তারপর সব গেট দিয়ে ঢোকা।",r`// === playwright.config.js
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  use: { baseURL: "http://localhost:5000" },
  projects: [
    { name: "login", testMatch: /login\.setup\.js/ },
    { name: "boss", use: { storageState: ".auth/boss.json" }, dependencies: ["login"], testIgnore: /visitor/ },
    { name: "visitor", testMatch: /visitor/ },
  ],
});

// === tests/login.setup.js
import { expect, test } from "@playwright/test";

test("log in once", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Name").fill("boss");
  await page.getByLabel("Password").fill(process.env.TEST_PASSWORD ?? "only-for-tests");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByText("Hello boss")).toBeVisible();
  await page.context().storageState({ path: ".auth/boss.json" });
});

// === tests/office.spec.js
import { expect, test } from "@playwright/test";

for (const room of ["Orders", "Prices", "Staff"]) {
  test(${"`"}boss opens ${"$"}{room}${"`"}, async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: room }).click();
    await expect(page.getByRole("heading")).toHaveText(room);
  });
}

// === tests/visitor.spec.js
import { expect, test } from "@playwright/test";

test("a visitor sees only the door", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Staff" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Log in" })).toBeVisible();
});

<!-- === web/index.html -->
<!doctype html><title>Office</title><main></main>
<script>
  const main = document.querySelector("main"), who = () => localStorage.getItem("who");          // a real site uses a cookie
  function draw() {
    main.innerHTML = who() ? "<p>Hello boss</p><button>Orders</button><button>Prices</button><button>Staff</button><h1></h1>"
      : '<form><label>Name <input name="n"></label><label>Password <input name="p" type="password"></label><button>Log in</button></form>';
    main.onclick = (e) => { if (who() && e.target.matches("button")) main.querySelector("h1").textContent = e.target.textContent; };
    if (!who()) main.querySelector("form").onsubmit = (e) => { e.preventDefault(); if (e.target.n.value && e.target.p.value) { localStorage.setItem("who", e.target.n.value); draw(); } };
  }
  draw();
</script>`,"Committing the saved file with the cookies into Git. It is a login. Put it into .gitignore.","Cookie-সহ file Git-এ রাখা। ওটাই একটা login। .gitignore-এ দিন।","And if tests disturb each other through the same user?","একই user দিয়ে test একে অন্যকে বিরক্ত করলে?","One user for each worker, or data with a random name.","প্রতি worker-এর আলাদা user, বা random নামের data।",{"lang": "javascript", "noTry": 1, "check": "from e2e_lab import *\nplaywright()"}],
  ],
  adv: [
["Find out why it failed · কেন ব্যর্থ হলো বের করা","The trace is a film of the test: each step, picture, request and console line. You go back and forth in it.","Trace হলো test-এর ছবি: প্রতি ধাপ, ছবি, request আর console লাইন। এগিয়ে-পিছিয়ে দেখা যায়।","The black box of an aeroplane. After the accident you know what happened.","বিমানের black box। দুর্ঘটনার পরে জানা যায় কী হয়েছিল।",r`// === playwright.config.js
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  timeout: 10_000,
  expect: { timeout: 1500 },
  use: { baseURL: "http://localhost:5000", trace: "retain-on-failure", screenshot: "only-on-failure" },
});

// === tests/broken.spec.js
import { expect, test } from "@playwright/test";

test("change for tea", async ({ page }) => {
  await test.step("buy a tea", async () => {
    await page.goto("/");
    await page.getByRole("button", { name: /^Tea/ }).click();
  });
  await test.step("pay with 200", async () => {
    await page.getByLabel("Money given").fill("200");
    await page.getByRole("button", { name: "Pay" }).click();
    await expect(page.getByRole("alert")).toHaveText("Give back: 90 ৳");       // wrong on purpose: it is 80
  });
});

// === tests/flaky.spec.js
import { expect, test } from "@playwright/test";

const lottery = ${"`"}<p id=a>...</p><script>setTimeout(() => a.textContent = "ready", 100 + Math.random() * 300)</script>${"`"};

test("badly written: a fixed pause", async ({ page }) => {
  await page.setContent(lottery);
  await page.waitForTimeout(250);
  expect(await page.locator("#a").textContent()).toBe("ready");
});

test("well written: waits for the thing itself", async ({ page }) => {
  await page.setContent(lottery);
  await expect(page.locator("#a")).toHaveText("ready");
});`,"Pressing \"run again\" until it is green. A test that is sometimes red hides a real mistake or is written badly.","সবুজ না হওয়া পর্যন্ত আবার চালানো। মাঝে মাঝে লাল test আসল ভুল লুকায় বা নিজেই খারাপ লেখা।","How do I prove that a test is reliable?","Test বিশ্বস্ত তা প্রমাণ করব কীভাবে?","Run it twenty times: npx playwright test --repeat-each=20","বিশবার চালান: npx playwright test --repeat-each=20",{"lang": "javascript", "noTry": 1, "check": "from e2e_lab import *\nplaywright(ok=False, runs=[\"tests/broken.spec.js\", \"tests/flaky.spec.js --repeat-each=8 --retries=0\"], max_lines=22, show=lambda d: __import__(\"e2e_lab\").traces(d))"}],
["Testing an API without a page · পাতা ছাড়াই API test","Playwright can also send plain requests. Prepare data by API, test one step in the browser, check the result by API: fast and strong.","Playwright সাধারণ request-ও পাঠায়। API দিয়ে data সাজান, browser-এ এক ধাপ test করুন, API দিয়ে ফল দেখুন: দ্রুত আর শক্ত।","Instead of walking through the whole house you use the side door to the room you want to see.","পুরো বাড়ি হেঁটে না গিয়ে পাশের দরজা দিয়ে দরকারি ঘরে ঢোকা।",r`// === server.js
import { createServer } from "node:http";

let orders = [], last = 0;
const page = ${"`"}<!doctype html><title>Orders</title><h1>Orders</h1><ul></ul><script>
const draw = async () => document.querySelector("ul").replaceChildren(...(await (await fetch("/api/orders")).json()).map((o) => {
  const li = document.createElement("li"), b = Object.assign(document.createElement("button"), { textContent: "Delete" });
  b.onclick = async () => { await fetch("/api/orders/" + o.id, { method: "DELETE" }); draw(); };
  li.append(o.who + ": " + o.taka + " ", b); return li; }));
draw();</script>${"`"};

createServer(async (q, r) => {
  const send = (code, body) => r.writeHead(code, { "content-type": "application/json" }).end(body === undefined ? "" : JSON.stringify(body));
  if (q.url === "/") return r.writeHead(200, { "content-type": "text/html" }).end(page);
  if (q.method === "GET") return send(200, orders);
  if (q.method === "DELETE") { const id = +q.url.split("/").pop(), there = orders.some((o) => o.id === id); orders = orders.filter((o) => o.id !== id); return send(there ? 204 : 404); }
  let o; try { o = JSON.parse((await q.toArray()).join("")); } catch { return send(400, { error: "no JSON" }); }
  if (!o.who || !(o.taka > 0)) return send(422, { error: "who and taka, please" });
  orders.push({ id: ++last, who: o.who, taka: o.taka }); send(201, orders.at(-1));
}).listen(5000);

// === tests/orders.spec.js
import { expect, test } from "@playwright/test";

const make = async (request, who, taka) => (await request.post("/api/orders", { data: { who, taka } })).json();

test("create, read, delete", async ({ request }) => {
  const r = await request.post("/api/orders", { data: { who: "Asha", taka: 120, id: 999 } });
  expect(r.status()).toBe(201);
  const made = await r.json();
  expect(made).toEqual({ id: expect.any(Number), who: "Asha", taka: 120 });
  expect(made.id).not.toBe(999);
  expect((await request.delete(${"`"}/api/orders/${"$"}{made.id}${"`"})).status()).toBe(204);
  expect((await request.delete(${"`"}/api/orders/${"$"}{made.id}${"`"})).status()).toBe(404);
});

for (const [name, data, code] of [["no name", { taka: 5 }, 422], ["negative", { who: "A", taka: -1 }, 422], ["no JSON", Buffer.from("{oops"), 400]]) {
  test(${"`"}refuses: ${"$"}{name}${"`"}, async ({ request }) => { expect((await request.post("/api/orders", { data, headers: { "content-type": "application/json" } })).status()).toBe(code); });
}

test("the button deletes only one", async ({ page, request }) => {
  const a = await make(request, "Babul", 10), b = await make(request, "Chan", 20);
  await page.goto("/");
  await page.getByRole("listitem").filter({ hasText: "Babul" }).getByRole("button").click();
  await expect(page.getByRole("listitem").filter({ hasText: "Babul" })).toHaveCount(0);
  const left = await (await request.get("/api/orders")).json();
  expect(left).toContainEqual(b);
  expect(left).not.toContainEqual(a);
});`,"Creating ten orders by clicking, only to test \"delete\". Click only on what this test is about.","শুধু \"delete\" test করতে click করে দশ order বানানো। যা নিয়ে test শুধু তাতেই click করুন।","Postman or Playwright?","Postman, না Playwright?","Postman for trying out by hand. What shall run each night belongs into code.","হাতে চেষ্টা করতে Postman। প্রতি রাতে যা চলবে তা code-এ।",{"lang": "javascript", "noTry": 1, "check": "from e2e_lab import *\napi_lesson()"}],
["Compare pictures · ছবি মেলানো","A screenshot test finds what no text test sees: a broken colour, a shifted button, a font that did not load.","Screenshot test এমন জিনিস ধরে যা লেখার test দেখে না: ভাঙা রং, সরে যাওয়া button, না আসা font।","Two pictures \"find the difference\", but the computer is looking.","\"পার্থক্য খুঁজুন\" খেলা, তবে দেখছে computer।",r`// === tests/look.spec.js
import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 400, height: 620 }, deviceScaleFactor: 1 });

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-24T10:00:00+06:00"));       // the date stands still
  await page.goto("/");
});

test("till with goods", async ({ page }) => {
  await page.getByRole("button", { name: /^Tea/ }).click();
  await expect(page).toHaveScreenshot("till.png", { maxDiffPixelRatio: 0.001, animations: "disabled", mask: [page.locator("#today")] });
});

test("only the bill", async ({ page }) => {
  await page.getByRole("button", { name: /^Oil/ }).click();
  await expect(page.getByLabel("Bill")).toHaveScreenshot("bill.png");
});

test("what a blind person hears", async ({ page }) => {
  await page.getByRole("button", { name: /^Tea/ }).click();
  await expect(page.getByLabel("Bill")).toMatchAriaSnapshot(${"`"}
    - region "Bill":
      - list:
        - listitem: /1 × Tea 120 ৳/
      - status: 120 ৳
      - spinbutton "Money given"
      - button "Pay"
      - alert
  ${"`"});
});`,"Taking pictures of the whole site with dates and advertising. They change daily. Cover such places with mask.","তারিখ আর বিজ্ঞাপনসহ পুরো site-এর ছবি। রোজ বদলায়। এমন জায়গা mask দিয়ে ঢাকুন।","Why does it fail on the server but not on my laptop?","Server-এ ব্যর্থ, laptop-এ নয় কেন?","Fonts are drawn differently. Make the pictures in the same container in which the tests run.","Font আলাদাভাবে আঁকা হয়। যে container-এ test চলে সেখানেই ছবি বানান।",{"lang": "javascript", "noTry": 1, "check": "from e2e_lab import *\npictures()"}],
["Usable for everybody, and fast · সবার জন্য ব্যবহারযোগ্য, আর দ্রুত","axe finds about half of all barriers by itself. Keyboard and speed you test with a few lines of your own.","axe প্রায় অর্ধেক বাধা নিজেই খুঁজে পায়। Keyboard আর গতি নিজের কয়েক লাইনে test করুন।","A ramp at the entrance. It helps wheelchairs, prams and people with suitcases.","প্রবেশপথে ramp। Wheelchair, শিশুর গাড়ি আর suitcase-ওয়ালা সবার কাজে লাগে।",r`// === tests/all.spec.js
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const barriers = async (page) => (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze())
  .violations.map((v) => ${"`"}${"$"}{v.impact}: ${"$"}{v.help} (${"$"}{v.nodes.length}x)${"`"});

test("our cash desk has no known barriers", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^Tea/ }).click();
  expect(await barriers(page)).toEqual([]);
});

test("what axe says about a careless page", async ({ page }) => {
  await page.setContent(${"`"}<html><title></title><img src="x.png"><input><p style="color:#bbb;background:#fff">Price 50</p><button></button></html>${"`"});
  console.log((await barriers(page)).join("\n"));
});

test("a whole sale with the keyboard only", async ({ page }) => {
  await page.goto("/");
  const inFocus = () => page.evaluate(() => document.activeElement.textContent || document.activeElement.id);
  for (let i = 0; i < 4; i++) await page.keyboard.press("Tab");
  expect(await inFocus()).toContain("Tea");
  await page.keyboard.press("Enter");
  await page.getByLabel("Money given").focus();
  await page.keyboard.type("200");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("alert")).toHaveText("Give back: 80 ৳");
});

test("quick even on a weak phone", async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  let bytes = 0;
  page.on("response", async (r) => (bytes += (await r.body().catch(() => "")).length));
  await page.goto("/", { waitUntil: "networkidle" });
  const seen = await page.evaluate(() => performance.getEntriesByName("first-contentful-paint")[0].startTime);
  expect(seen).toBeLessThan(1800);
  expect(bytes).toBeLessThan(60_000);
});`,"Being satisfied with \"0 violations\". A machine does not notice whether a description makes sense.","\"0 violations\"-এ সন্তুষ্ট থাকা। বর্ণনার মানে আছে কি না machine বোঝে না।","Is that required by law?","এটা কি আইনে লাগে?","In the EU since June 2025 for many online shops and services, also for sellers from outside. Clients abroad ask for it.","EU-তে জুন 2025 থেকে অনেক online দোকান ও service-এ, বাইরের বিক্রেতার জন্যও। বিদেশি client এটা চায়।",{"lang": "javascript", "noTry": 1, "check": "from e2e_lab import *\nplaywright(ok=False, max_lines=60, show=lambda d: None)"}],
["Selenium in a team: pages, Grid, parallel · দলে Selenium: page, Grid, parallel","Page objects in Python, tests on many machines through Selenium Grid, and pictures of failures for the report.","Python-এ page object, Selenium Grid দিয়ে অনেক machine-এ test, আর ব্যর্থতার ছবি report-এ।","One conductor, many orchestras. He says what to play, they play at the same time in different halls.","এক conductor, অনেক orchestra। তিনি বলেন কী বাজবে, আলাদা হলে একসাথে বাজে।",r`# === conftest.py
import pathlib, pytest
from selenium import webdriver

GRID = "http://localhost:4444"

@pytest.fixture
def driver(request):
    options = webdriver.ChromeOptions()
    options.add_argument("--headless=new")
    options.add_argument("--window-size=420,700")
    options.set_capability("se:name", request.node.name)          # so the Grid shows which test is running
    d = webdriver.Remote(GRID, options=options)
    yield d
    if getattr(request.node, "failed", False):
        pathlib.Path("shots").mkdir(exist_ok=True)
        d.save_screenshot(f"shots/{request.node.name}.png")
    d.quit()

@pytest.hookimpl(hookwrapper=True)
def pytest_runtest_makereport(item, call):
    result = (yield).get_result()
    if result.when == "call" and result.failed or getattr(result, "wasxfail", None) and call.excinfo: item.failed = True

# === till.py
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as see
from selenium.webdriver.support.ui import WebDriverWait

class Till:
    def __init__(self, driver): self.d, self.wait = driver, WebDriverWait(driver, 5, 0.1)
    def open(self): self.d.get("http://localhost:5000/"); self.wait.until(see.presence_of_element_located((By.CLASS_NAME, "product"))); return self
    def add(self, *names):
        for n in names: self.wait.until(see.element_to_be_clickable((By.XPATH, f"//button[contains(@class,'product')][b[text()='{n}']]"))).click()
        return self
    def pay(self, given):
        box = self.d.find_element(By.ID, "given"); box.clear(); box.send_keys(str(given))
        self.d.find_element(By.ID, "pay").click()
        return self.text("message")
    def text(self, id): return self.d.find_element(By.ID, id).text

# === test_till.py
import pytest
from till import Till

@pytest.fixture
def till(driver): return Till(driver).open()

@pytest.mark.parametrize("goods,given,answer", [
    (["Tea"], 500, "Give back: 380 ৳"),
    (["Tea", "Soap"], 175, "Give back: 0 ৳"),
    (["Oil 1 l"] * 6, 1000, "Not enough money"),
], ids=["change", "exact", "too little"])
def test_change(till, goods, given, answer): assert till.add(*goods).pay(given) == answer

def test_the_day_adds_up(till):
    till.add("Tea").pay(120); till.add("Soap", "Soap").pay(200)
    assert till.text("today") == "Today: 2 sales, 230 ৳"

@pytest.mark.xfail(reason="shows how a failure is photographed", strict=True)
def test_wrong_on_purpose(till): assert till.add("Tea").text("total") == "1 ৳"`,"Sharing one browser between tests. The second test then finds the leftovers of the first.","Test-গুলোর মধ্যে এক browser ভাগ করা। দ্বিতীয় test তখন প্রথমটার ফেলে যাওয়া জিনিস পায়।","How do I start a Grid?","Grid চালু করব কীভাবে?","docker run -p 4444:4444 selenium/standalone-chromium, and webdriver.Remote(\"http://localhost:4444\", options=...).","docker run -p 4444:4444 selenium/standalone-chromium, আর webdriver.Remote(\"http://localhost:4444\", options=...)।",{"lang": "python", "noTry": 1, "check": "from e2e_lab import *\nselenium(\"pytest -v\", \"ls shots\")"}],
  ],
  job: [
["Project: the test suite of the cash desk · Project: cash desk-এর test suite","Which ways through the shop earn money? Those are tested first. A plan, a page object, eight tests, one report.","দোকানের কোন পথ টাকা আনে? সেগুলো আগে test হয়। এক plan, এক page object, আট test, এক report।","A pilot's checklist. Short, but nobody flies without it.","Pilot-এর checklist। ছোট, কিন্তু এটা ছাড়া কেউ ওড়ে না।",r`// === PLAN.md
# What can go wrong in the shop?

| Risk | What happens then | Test |
| --- | --- | --- |
| Wrong sum or change | We lose money or customers | sale: buys, pays, gets change |
| Discount wrong | Quarrel at the till | sale: five percent from 1000 taka |
| Sale without enough money | Cash box does not add up | sale: too little money |
| Sale disappears | The evening report is wrong | sale: sales survive a new start |
| Internet gone | Nobody can sell | hard days: works without internet |
| Two tabs open | One overwrites the other | hard days: two tabs show the same |
| Damaged storage | White page in the morning | hard days: opens with damaged data |
| Midnight | Sales land on the wrong day | hard days: a new day begins at zero |
// === tests/till.js
import { test as base } from "@playwright/test";

export class Till {
  constructor(page) {
    this.page = page;
    this.total = page.locator("#total");
    this.message = page.getByRole("alert");
    this.today = page.locator("#today");
  }
  async open() { await this.page.goto("/"); return this; }
  async add(name, times = 1) {
    const button = this.page.getByLabel("Products").getByRole("button", { name: new RegExp(${"`"}^${"$"}{name}${"`"}) });
    for (let i = 0; i < times; i++) await button.click();
  }
  async pay(given) {
    if (given !== undefined) await this.page.getByLabel("Money given").fill(String(given));
    await this.page.getByRole("button", { name: "Pay" }).click();
  }
}
export const test = base.extend({ till: async ({ page }, use) => use(await new Till(page).open()) });
export { expect } from "@playwright/test";
// === tests/sale.spec.js
import { expect, test } from "./till.js";

test("buys, pays, gets change", async ({ till }) => {
  await till.add("Rice", 2);
  await till.add("Tea");
  await expect(till.total).toHaveText("280 ৳");
  await till.pay(500);
  await expect(till.message).toHaveText("Give back: 220 ৳");
  await expect(till.total).toHaveText("0 ৳");
});

test("five percent from 1000 taka", async ({ till }) => {
  await till.add("Oil", 5);
  await expect(till.total).toHaveText("950 ৳");
  await till.add("Soap");
  await expect(till.total).toHaveText("955 ৳");
});

test("too little money: no sale", async ({ till }) => {
  await till.add("Eggs");
  await till.pay(100);
  await expect(till.message).toHaveText("Not enough money");
  await expect(till.total).toHaveText("150 ৳");
  await expect(till.today).toContainText("0 sales");
});

test("sales survive a new start", async ({ till, page }) => {
  await till.add("Milk");
  await till.pay();
  await page.reload();
  await expect(till.today).toHaveText("Today: 1 sales, 95 ৳");
});
// === tests/hard-days.spec.js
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
// === playwright.config.js
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI, // a forgotten test.only must not hide the others
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["blob"], ["github"]] : [["list"], ["html", { open: "never" }], ["json", { outputFile: "results.json" }]],
  use: { baseURL: "http://localhost:5000", trace: "retain-on-failure", screenshot: "only-on-failure" },
  projects: [
    { name: "computer", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: { command: "npx http-server ../cashdesk -p 5000 -c-1", url: "http://localhost:5000", reuseExistingServer: true },
});`,"Counting tests instead of risks. Eight good ones beat eighty that all test the same.","ঝুঁকির বদলে test গোনা। একই জিনিসের আশিটার চেয়ে আটটা ভালো test বড়।","What do we not test here?","এখানে কী test করি না?","The rule of the discount in all details. That does cash.test.js in milliseconds.","Discount-এর নিয়মের সব খুঁটিনাটি। সেটা cash.test.js মিলিসেকেন্ডে করে।",{"lang": "javascript", "noTry": 1, "note": ["The full project is on GitHub in samples/cashdesk-e2e.", "পুরো project GitHub-এ samples/cashdesk-e2e-তে।"], "check": "from e2e_lab import *\nsuite()"}],
["Project: every push is tested · Project: প্রতি push-এ test","GitHub starts a container, runs the suite in parts at the same time and keeps the report. Red means: nobody can merge.","GitHub container চালু করে, suite ভাগ করে একসাথে চালায়, report রাখে। লাল মানে: কেউ merge করতে পারে না।","A barrier at the car park. Without a ticket it stays down.","Car park-এর barrier। টিকিট ছাড়া ওঠে না।",r`# === .github/workflows/e2e.yml
name: Browser tests
on: [push, pull_request]
permissions: { contents: read }

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    container: mcr.microsoft.com/playwright:v1.66.1-noble # browsers and fonts are inside
    strategy:
      fail-fast: false
      matrix: { part: [1, 2] }
    steps:
      - uses: actions/checkout@v6
      - run: npm ci
      - run: npx playwright test --shard=${"$"}{{ matrix.part }}/2
      - uses: actions/upload-artifact@v6
        if: ${"$"}{{ !cancelled() }}
        with: { name: "part-${"$"}{{ matrix.part }}", path: blob-report, retention-days: 7 }

  report:
    needs: test
    if: ${"$"}{{ !cancelled() }}
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: npm ci
      - uses: actions/download-artifact@v7
        with: { path: all, pattern: part-*, merge-multiple: true }
      - run: PLAYWRIGHT_JSON_OUTPUT_NAME=results.json npx playwright merge-reports --reporter=html,json ./all
      - run: node numbers.js >> "$GITHUB_STEP_SUMMARY"
      - uses: actions/upload-artifact@v6
        with: { name: report, path: playwright-report }
// === numbers.js
// Reads results.json and prints the three figures that a team needs.
import { readFileSync } from "node:fs";

const { suites, stats } = JSON.parse(readFileSync("results.json", "utf8"));
const all = (s) => [...(s.specs ?? []).flatMap((x) => x.tests.map((t) => ({ title: x.title, project: t.projectName, status: t.status, ms: t.results.reduce((a, r) => a + r.duration, 0) }))), ...(s.suites ?? []).flatMap(all)];
const tests = suites.flatMap(all);
const slow = tests.toSorted((a, b) => b.ms - a.ms).slice(0, 3);

console.log(${"`"}${"$"}{stats.expected} of ${"$"}{tests.length} tests are right, ${"$"}{stats.unexpected} failed, ${"$"}{stats.flaky} needed a second try${"`"});
console.log(${"`"}Slowest: ${"$"}{slow.map((t) => ${"`"}${"$"}{t.title} (${"$"}{t.project})${"`"}).join("; ")}${"`"});
for (const t of tests.filter((t) => t.status === "flaky")) console.log(${"`"}Repair this one: ${"$"}{t.title}${"`"});`,"Retrying three times and calling it green. Count how often a retry was needed, and repair these tests.","তিনবার retry করে সবুজ বলা। কতবার retry লেগেছে গুনুন, সেই test-গুলো ঠিক করুন।","How long may it take?","কতক্ষণ লাগতে পারে?","Under ten minutes. Longer, and people begin to work around it.","দশ মিনিটের কম। বেশি হলে মানুষ এড়াতে শুরু করে।",{"lang": "javascript", "noTry": 1, "check": "from e2e_lab import *\npipeline()"}],
["AI writes tests, you check them · AI test লেখে, আপনি দেখেন","codegen records your clicks. An AI agent with the Playwright MCP server can explore a page and write tests. You decide whether they test the right thing.","codegen আপনার click record করে। Playwright MCP server-সহ AI agent পাতা ঘুরে test লিখতে পারে। ঠিক জিনিস test হচ্ছে কি না আপনি ঠিক করেন।","A quick apprentice. He writes much, the master signs.","চটপটে শিক্ষানবিশ। অনেক লেখে, সই করে ওস্তাদ।",r`// === tests/quick.spec.js
import { expect, test } from "@playwright/test";

// Two tests as an assistant might write them. Which one is worth something?
test("weak: something happens", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^Tea/ }).click();
  await page.getByRole("button", { name: "Pay" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
});

test("strong: the right thing happens", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^Tea/ }).dblclick();
  await page.getByLabel("Money given").fill("500");
  await page.getByRole("button", { name: "Pay" }).click();
  await expect(page.getByRole("alert")).toHaveText("Give back: 260 ৳");
  await expect(page.locator("#today")).toContainText("1 sales, 240 ৳");
});

// === breaks.json
[
  { "name": "gives back too little", "file": "app.js", "from": "taka(given - total)", "to": "taka(given - total - 10)" },
  { "name": "forgets the count", "file": "cash.js", "from": "sum: p.taka * state.lines[p.id]", "to": "sum: p.taka" },
  { "name": "does not store the sale", "file": "cash.js", "from": "sales: [...state.sales, sale]", "to": "sales: state.sales" }
]`,"Accepting a test that has never been red. Break the app on purpose: does the test notice?","কখনো লাল হয়নি এমন test মেনে নেওয়া। ইচ্ছা করে app ভাঙুন: test ধরে?","How do I start?","শুরু করব কীভাবে?","npx playwright codegen localhost:5000, and for agents: npx playwright init-agents, or the server @playwright/mcp.","npx playwright codegen localhost:5000, আর agent-এর জন্য: npx playwright init-agents, বা server @playwright/mcp।",{"lang": "javascript", "noTry": 1, "check": "from e2e_lab import *\nmutation()"}],
["Interview: test automation · Interview: test automation","Questions about strategy, waiting, structure and numbers, with short answers from this course.","Strategy, অপেক্ষা, গঠন আর সংখ্যার প্রশ্ন, এই course থেকে ছোট উত্তরসহ।","A cook who shows his kitchen, not only the menu.","রান্নাঘর দেখান এমন বাবুর্চি, শুধু menu নয়।",r`const pyramid = { unit: { n: 400, sec: 0.005 }, api: { n: 60, sec: 0.2 }, browser: { n: 15, sec: 6 } };
const time = Object.entries(pyramid).map(([k, { n, sec }]) => [k, n * sec]);
for (const [k, s] of time) console.log(k.padEnd(8), String(pyramid[k].n).padStart(4), "tests", s.toFixed(0).padStart(4), "seconds");
console.log("all 475 through the browser instead:", ((475 * 6) / 60).toFixed(1), "minutes");

const pays = (minutesByHand, runsPerMonth, hoursToWrite, careHours) => {
  const saved = (minutesByHand * runsPerMonth) / 60 - careHours;
  return saved > 0 ? ${"`"}after ${"$"}{(hoursToWrite / saved).toFixed(1)} months${"`"} : "never, test it by hand";
};
console.log("login, 60 runs a month:", pays(5, 60, 4, 1), "| yearly report:", pays(20, 1 / 12, 8, 0.5));

for (const [q, a] of Object.entries({
  "Flaky test, what now?": "trace, find the reason (time, order, data), repair. Never only a retry",
  "implicit or explicit wait?": "explicit, for one condition. In Playwright locators and expect wait by themselves",
  "Page object, what for?": "one place for each page, tests in the language of the shop",
  "Good locator?": "role and name, then label, then test id, never a long CSS path",
  "Playwright vs Selenium?": "own protocol, waiting built in, trace / W3C standard, every language, large Grid",
  "What do you not automate?": "looks and feelings, things tried once, what changes every week",
  "Test is green, bug is live?": "write the test that would have found it, then repair",
})) console.log(${"`"}\n${"$"}{q}\n  ${"$"}{a}${"`"});`,"\"I automate everything.\" Say what you leave out and why.","\"আমি সব automate করি।\" কী বাদ দেন আর কেন, বলুন।","What do they give me as a live task?","Live কাজ কী দেয়?","A small page and 45 minutes. Start with one way through that earns money, with good locators, and talk while you work.","ছোট পাতা আর 45 মিনিট। টাকা আনে এমন এক পথ দিয়ে শুরু করুন, ভালো locator-সহ, আর কাজের সময় কথা বলুন।",{"lang": "javascript"}],
  ],
};
