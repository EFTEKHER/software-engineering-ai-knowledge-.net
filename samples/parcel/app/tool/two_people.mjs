// Asha sends a parcel in one browser, Babul delivers it in another one. Usage: node two_people.mjs folder-for-pictures
import { chromium } from "playwright";
const browser = await chromium.launch(process.env.CI ? { executablePath: "/opt/pw-browsers/chromium" } : {});
const url = "http://localhost:3000/app/", dir = process.argv[2];

async function person(name, phone, place) {
  const context = await browser.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 2, geolocation: place, permissions: ["geolocation"] });
  const page = await context.newPage();
  page.on("pageerror", (e) => console.log(name, "ERROR", e.message));
  await page.goto(url);
  await page.locator("flt-semantics-placeholder").dispatchEvent("click");      // Flutter paints on a canvas. This switches on the tree for screen readers, and we use it too
  const middle = async (what) => { await what.waitFor(); const b = await what.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
  const press = (text) => middle(page.getByRole("button", { name: text }).first());
  const write = async (label, text) => { await middle(page.getByLabel(label)); await page.waitForTimeout(250); await page.keyboard.type(text, { delay: 20 }); };       // like a person, not all at once
  const see = async (text) => {                                                // waits until a screen reader would read it, gives back the match
    for (let i = 0; i < 100; i++) {
      const found = (await page.locator("body").ariaSnapshot()).match(text);
      if (found) return found;
      await page.waitForTimeout(200);
    }
    throw new Error(`${name} does not see ${text}:\n` + (await page.locator("body").ariaSnapshot()));
  };
  await press("I am new here");
  await write("Phone", phone);
  await write("Password", "long-enough");
  await write("Your name", name);
  if (place) await page.getByText("I am a rider").click();
  await press("Create account");
  return { page, press, write, context, see };
}
const babul = await person("Babul", "01822222222", { latitude: 23.812, longitude: 90.372 });
await babul.see("Go online");
await babul.page.getByRole("switch").click();
await babul.see("Waiting for a parcel");
console.log("Babul is online and waits");

const asha = await person("Asha", "01722222222");
await asha.press("Send a parcel");
await asha.see("Tap: from where?");
await asha.page.waitForTimeout(600);
const tap = (x, y) => asha.page.mouse.click(16 + 358 * x, 72 + 325 * y);
await tap(0.3, 0.5);
await tap(0.72, 0.62);
await asha.write("Phone of the receiver", "01911111111");
await asha.see(/Send for \d+ taka/);
await asha.press(/Send for \d+ taka/);
const code = (await asha.see(/Code for the receiver: (\d{4})/))[1];
console.log("Asha has sent a parcel");

await babul.see("you earn");
await babul.page.waitForTimeout(600);
await babul.page.screenshot({ path: dir + "/1_Babul%20is%20asked.png" });
await babul.press("Accept");
await babul.press("I have the parcel");
await babul.context.setGeolocation({ latitude: 23.793, longitude: 90.392 });
await asha.see("Your parcel is on the way");
await asha.page.waitForTimeout(6000);
await asha.page.screenshot({ path: dir + "/2_Asha%20sees%20him%20ride.png" });
console.log("Babul rides, Asha sees him on the map");

await babul.press("Deliver");
await babul.page.waitForTimeout(500);
await babul.page.keyboard.type(code, { delay: 50 });
await asha.see("Delivered");
await asha.page.waitForTimeout(1000);
await asha.page.screenshot({ path: dir + "/3_delivered.png" });
console.log("Asha reads: Delivered");
await browser.close();
