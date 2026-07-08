import { test, expect } from "@playwright/test";

const uniqueEmail = () => `e2e-tasks-${Date.now()}-${Math.floor(Math.random() * 10000)}@test.com`;

/**
 * Registers a brand-new user before each test so every test runs against
 * an empty, isolated task list (mirrors the backend's per-user ownership
 * isolation, exercised end-to-end here through the real UI).
 */
test.beforeEach(async ({ page }) => {
  await page.goto("/register");
  await page.getByLabel("Full name").fill("Task Flow Tester");
  await page.getByLabel("Email").fill(uniqueEmail());
  await page.getByLabel("Password").fill("Password123!");
  await page.getByRole("button", { name: /create account/i }).click();
  await expect(page).toHaveURL(/\/dashboard/);

  await page.getByRole("link", { name: "Tasks" }).click();
  await expect(page).toHaveURL(/\/tasks/);
});

test.describe("Task management", () => {
  test("create, edit, mark complete, and delete a task", async ({ page }) => {
    // Empty state first, since this is a brand-new user.
    await expect(page.getByText(/no tasks yet/i)).toBeVisible();

    // Create
    await page.getByRole("button", { name: /new task/i }).click();
    await page.getByLabel("Title").fill("Write the capstone README");
    await page.getByLabel("Description").fill("Cover setup, API docs, and deployment.");
    await page.getByLabel("Priority").selectOption("high");
    await page.getByRole("button", { name: /create task/i }).click();

    await expect(page.getByText("Write the capstone README")).toBeVisible();
    await expect(page.getByText(/1 task total/i)).toBeVisible();

    // Edit
    await page.getByRole("button", { name: /^edit write the capstone readme$/i }).click();
    await page.getByLabel("Title").fill("Write the capstone README (v2)");
    await page.getByRole("button", { name: /save changes/i }).click();
    await expect(page.getByText("Write the capstone README (v2)")).toBeVisible();

    // Advance status via the stepper (todo -> in-progress -> done)
    const statusGroup = page.getByRole("group", { name: /task status/i });
    await statusGroup.getByRole("button", { name: /set status to in progress/i }).click();
    await expect(page.getByText("In progress")).toBeVisible();
    await statusGroup.getByRole("button", { name: /set status to done/i }).click();
    await expect(page.getByText(/^done$/i).first()).toBeVisible();

    // Delete
    await page.getByRole("button", { name: /^delete write the capstone readme \(v2\)$/i }).click();
    await page.getByRole("button", { name: /^delete$/i }).click();

    await expect(page.getByText(/no tasks yet/i)).toBeVisible();
  });

  test("filters tasks by search term", async ({ page }) => {
    for (const title of ["Buy groceries", "Deploy backend", "Buy a birthday gift"]) {
      await page.getByRole("button", { name: /new task/i }).click();
      await page.getByLabel("Title").fill(title);
      await page.getByRole("button", { name: /create task/i }).click();
      await expect(page.getByText(title)).toBeVisible();
    }

    await page.getByPlaceholder(/search tasks by title/i).fill("Buy");

    await expect(page.getByText("Buy groceries")).toBeVisible();
    await expect(page.getByText("Buy a birthday gift")).toBeVisible();
    await expect(page.getByText("Deploy backend")).not.toBeVisible();
  });
});
