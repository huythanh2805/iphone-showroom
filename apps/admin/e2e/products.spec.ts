import { test, expect } from "@playwright/test";

/**
 * Critical flow: an authenticated staff member can create a product and
 * publish it. Requires the API + a seeded database (see docs/development.md)
 * and at least one brand/category already seeded.
 */
test.describe("Product management", () => {
  test.beforeEach(async ({ page }) => {
    const email = process.env.E2E_ADMIN_EMAIL ?? "admin@showroom.local";
    const password = process.env.E2E_ADMIN_PASSWORD ?? "ChangeMe123!";

    await page.goto("/login");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page).toHaveURL("/");
  });

  test("staff can create a new product", async ({ page }) => {
    await page.goto("/products/new");

    const productName = `E2E Test iPhone ${Date.now()}`;
    await page.getByLabel("Product Name").fill(productName);
    await page.locator("select[name=brandId]").selectOption({ index: 1 });
    await page.locator("select[name=categoryId]").selectOption({ index: 1 });
    await page.getByRole("button", { name: /create product/i }).click();

    await expect(page.getByRole("heading", { name: productName })).toBeVisible();
    await expect(page.getByText(/draft/i)).toBeVisible();
  });

  test("staff can publish and unpublish a product", async ({ page }) => {
    await page.goto("/products");
    await page.locator("a[href^='/products/']").first().click();

    const toggleButton = page.getByRole("button", { name: /^(publish|unpublish)$/i });
    const initialLabel = await toggleButton.textContent();
    await toggleButton.click();
    await expect(toggleButton).not.toHaveText(initialLabel ?? "");
  });
});
