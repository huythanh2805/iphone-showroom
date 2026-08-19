import { test, expect } from "@playwright/test";

/**
 * Critical flow: unauthenticated staff are redirected to /login, invalid
 * credentials are rejected, and valid credentials reach the dashboard.
 * Requires the API + a seeded database running — the seed script prints
 * the admin login (see docs/development.md).
 */
test.describe("Admin authentication", () => {
  test("unauthenticated visitors are redirected to login", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/login/);
  });

  test("invalid credentials show an error and stay on login", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("nobody@example.com");
    await page.getByLabel("Password").fill("wrong-password");
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page.getByText(/invalid credentials/i)).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test("valid credentials reach the dashboard", async ({ page }) => {
    const email = process.env.E2E_ADMIN_EMAIL ?? "admin@showroom.local";
    const password = process.env.E2E_ADMIN_PASSWORD ?? "ChangeMe123!";

    await page.goto("/login");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: /sign in/i }).click();

    await expect(page).toHaveURL("/");
    await expect(page.getByRole("heading", { name: /welcome/i })).toBeVisible();
  });
});
