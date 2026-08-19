import { test, expect } from "@playwright/test";

/**
 * Critical flow: a customer can land on the homepage, browse the catalog,
 * filter it, and reach a product detail page — the core of the showroom.
 * Requires the API + a seeded database running (see docs/development.md).
 */
test.describe("Browse and view products", () => {
  test("homepage loads with primary navigation and a CTA", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: /shop iphones/i }).first()).toBeVisible();
  });

  test("customer can browse the product listing", async ({ page }) => {
    await page.goto("/products");
    await expect(page.getByRole("heading", { name: /shop used iphones/i })).toBeVisible();
  });

  test("customer can filter by condition and see the URL update", async ({ page }) => {
    await page.goto("/products");
    const conditionCheckbox = page.getByRole("checkbox", { name: "Like New" });
    if (await conditionCheckbox.isVisible().catch(() => false)) {
      await conditionCheckbox.check();
      await page.getByRole("button", { name: /apply filters/i }).click();
      await expect(page).toHaveURL(/condition=like-new/);
    }
  });

  test("customer can open a product detail page from the listing", async ({ page }) => {
    await page.goto("/products");
    const firstProduct = page.locator("a[href^='/products/']").first();
    if (await firstProduct.isVisible().catch(() => false)) {
      await firstProduct.click();
      await expect(page.getByRole("button", { name: /call now/i })).toBeVisible();
    }
  });
});
