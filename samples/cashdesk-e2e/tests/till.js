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
    const button = this.page.getByLabel("Products").getByRole("button", { name: new RegExp(`^${name}`) });
    for (let i = 0; i < times; i++) await button.click();
  }
  async pay(given) {
    if (given !== undefined) await this.page.getByLabel("Money given").fill(String(given));
    await this.page.getByRole("button", { name: "Pay" }).click();
  }
}
export const test = base.extend({ till: async ({ page }, use) => use(await new Till(page).open()) });
export { expect } from "@playwright/test";
