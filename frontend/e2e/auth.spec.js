import { test, expect } from "@playwright/test";

/**
 * Generates a unique email per test run so repeated runs never collide
 * with a previously-registered account in the (persistent) database.
 */
const uniqueEmail = () => `e2e-${Date.now()}-${Math.floor(Math.random() * 10000)}@test.com`;

test.describe("Authentication", () => {
  test("a new user can register and lands on the dashboard", async ({ page }) => {
    await page.goto("/register");

    await page.getByLabel("Full name").fill("Playwright Tester");
    await page.getByLabel("Email").fill(uniqueEmail());
    await page.getByLabel("Password").fill("Password123!");
    await page.getByRole("button", { name: /create account/i }).click();

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByRole("heading", { name: /welcome back/i })).toBeVisible();
  });

  test("shows an error for invalid login credentials", async ({ page }) => {
    await page.goto("/login");

    await page.getByLabel("Email").fill("nobody-e2e@test.com");
    await page.getByLabel("Password").fill("WrongPassword1");
    await page.getByRole("button", { name: /^log in$/i }).click();

    await expect(page.getByRole("alert")).toContainText(/invalid email or password/i);
    await expect(page).toHaveURL(/\/login/);
  });

  test("an authenticated user can log out and is redirected to login", async ({ page }) => {
    const email = uniqueEmail();

    await page.goto("/register");
    await page.getByLabel("Full name").fill("Logout Tester");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill("Password123!");
    await page.getByRole("button", { name: /create account/i }).click();

    await expect(page).toHaveURL(/\/dashboard/);

    await page.getByRole("button", { name: /log out/i }).click();

    await expect(page).toHaveURL(/\/login/);

    // Protected routes must redirect back to login once logged out.
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });
});
