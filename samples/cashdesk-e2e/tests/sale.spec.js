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
