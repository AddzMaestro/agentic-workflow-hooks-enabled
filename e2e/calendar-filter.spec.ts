import { test, expect } from "@playwright/test";

test.describe("Calendar Filter Feature", () => {
  test.beforeEach(async ({ page }) => {
    // Start the server and navigate to the app
    await page.goto("http://localhost:3000");
  });

  test("should display filter section with date inputs", async ({ page }) => {
    // Verify filter section is visible
    await expect(page.locator(".filter-section")).toBeVisible();
    await expect(page.locator(".filter-section h2")).toContainText(
      "Filter Tasks",
    );

    // Verify filter controls
    await expect(page.locator("#filterStartDate")).toBeVisible();
    await expect(page.locator("#filterEndDate")).toBeVisible();
    await expect(page.locator("#applyFilterBtn")).toContainText("Apply Filter");
    await expect(page.locator("#clearFilterBtn")).toContainText("Clear Filter");
  });

  test("should create tasks with due dates", async ({ page }) => {
    // Add a task with due date
    await page.fill("#taskTitle", "Task with due date");
    await page.fill("#taskDescription", "This task has a due date");
    await page.fill("#taskDueDate", "2024-12-25");
    await page.click('button[type="submit"]');

    // Verify task appears with due date
    await expect(page.locator(".task-item")).toHaveCount(1);
    await expect(page.locator(".task-title")).toContainText(
      "Task with due date",
    );
    await expect(page.locator(".task-meta")).toContainText("Due: 12/25/2024");
  });

  test("should create tasks without due dates", async ({ page }) => {
    // Add a task without due date
    await page.fill("#taskTitle", "Task without due date");
    await page.fill("#taskDescription", "This task has no due date");
    await page.click('button[type="submit"]');

    // Verify task appears without due date
    await expect(page.locator(".task-item")).toHaveCount(1);
    await expect(page.locator(".task-title")).toContainText(
      "Task without due date",
    );
    await expect(page.locator(".task-meta")).not.toContainText("Due:");
  });

  test("should filter tasks by date range", async ({ page }) => {
    // Add multiple tasks with different due dates
    const tasks = [
      { title: "Old task", dueDate: "2024-01-01" },
      { title: "Recent task", dueDate: "2024-06-15" },
      { title: "Future task", dueDate: "2024-12-25" },
      { title: "No due date task", dueDate: "" },
    ];

    for (const task of tasks) {
      await page.fill("#taskTitle", task.title);
      if (task.dueDate) {
        await page.fill("#taskDueDate", task.dueDate);
      }
      await page.click('button[type="submit"]');
      // Clear the due date field for the next iteration
      await page.fill("#taskDueDate", "");
    }

    // Verify all tasks are visible initially
    await expect(page.locator(".task-item")).toHaveCount(4);

    // Apply date filter
    await page.fill("#filterStartDate", "2024-06-01");
    await page.fill("#filterEndDate", "2024-12-31");
    await page.click("#applyFilterBtn");

    // Verify only tasks within date range are visible
    await expect(page.locator(".task-item")).toHaveCount(2);
    await expect(page.locator(".task-title").first()).toContainText(
      "Future task",
    );
    await expect(page.locator(".task-title").nth(1)).toContainText(
      "Recent task",
    );

    // Verify tasks outside range are not visible
    await expect(page.locator(".task-title")).not.toContainText("Old task");
    await expect(page.locator(".task-title")).not.toContainText(
      "No due date task",
    );
  });

  test("should filter tasks by start date only", async ({ page }) => {
    // Add tasks with different due dates
    await page.fill("#taskTitle", "Old task");
    await page.fill("#taskDueDate", "2024-01-01");
    await page.click('button[type="submit"]');

    await page.fill("#taskTitle", "Recent task");
    await page.fill("#taskDueDate", "2024-06-15");
    await page.click('button[type="submit"]');

    await page.fill("#taskTitle", "Future task");
    await page.fill("#taskDueDate", "2024-12-25");
    await page.click('button[type="submit"]');

    // Apply start date filter only
    await page.fill("#filterStartDate", "2024-06-01");
    await page.click("#applyFilterBtn");

    // Verify only tasks from start date onwards are visible
    await expect(page.locator(".task-item")).toHaveCount(2);
    await expect(page.locator(".task-title").first()).toContainText(
      "Future task",
    );
    await expect(page.locator(".task-title").nth(1)).toContainText(
      "Recent task",
    );
  });

  test("should filter tasks by end date only", async ({ page }) => {
    // Add tasks with different due dates
    await page.fill("#taskTitle", "Old task");
    await page.fill("#taskDueDate", "2024-01-01");
    await page.click('button[type="submit"]');

    await page.fill("#taskTitle", "Recent task");
    await page.fill("#taskDueDate", "2024-06-15");
    await page.click('button[type="submit"]');

    await page.fill("#taskTitle", "Future task");
    await page.fill("#taskDueDate", "2024-12-25");
    await page.click('button[type="submit"]');

    // Apply end date filter only
    await page.fill("#filterEndDate", "2024-06-30");
    await page.click("#applyFilterBtn");

    // Verify only tasks up to end date are visible
    await expect(page.locator(".task-item")).toHaveCount(2);
    await expect(page.locator(".task-title").first()).toContainText(
      "Recent task",
    );
    await expect(page.locator(".task-title").nth(1)).toContainText("Old task");
  });

  test("should clear filter and show all tasks", async ({ page }) => {
    // Add tasks with different due dates
    await page.fill("#taskTitle", "Task 1");
    await page.fill("#taskDueDate", "2024-01-01");
    await page.click('button[type="submit"]');

    await page.fill("#taskTitle", "Task 2");
    await page.fill("#taskDueDate", "2024-12-25");
    await page.click('button[type="submit"]');

    // Apply filter
    await page.fill("#filterStartDate", "2024-12-01");
    await page.click("#applyFilterBtn");

    // Verify only one task is visible
    await expect(page.locator(".task-item")).toHaveCount(1);

    // Clear filter
    await page.click("#clearFilterBtn");

    // Verify all tasks are visible again
    await expect(page.locator(".task-item")).toHaveCount(2);
    await expect(page.locator("#filterStartDate")).toHaveValue("");
    await expect(page.locator("#filterEndDate")).toHaveValue("");
  });

  test("should show error when no date is selected for filtering", async ({
    page,
  }) => {
    // Try to apply filter without selecting any dates
    await page.click("#applyFilterBtn");

    // Verify error message is shown
    await expect(page.locator(".error")).toContainText(
      "Please select at least one date for filtering",
    );
  });

  test("should maintain filter after adding new tasks", async ({ page }) => {
    // Add a task with due date
    await page.fill("#taskTitle", "Task in range");
    await page.fill("#taskDueDate", "2024-06-15");
    await page.click('button[type="submit"]');

    // Apply filter
    await page.fill("#filterStartDate", "2024-06-01");
    await page.fill("#filterEndDate", "2024-06-30");
    await page.click("#applyFilterBtn");

    // Verify task is visible
    await expect(page.locator(".task-item")).toHaveCount(1);

    // Add another task outside the range
    await page.fill("#taskTitle", "Task outside range");
    await page.fill("#taskDueDate", "2024-12-25");
    await page.click('button[type="submit"]');

    // Verify only the task in range is still visible (filter maintained)
    await expect(page.locator(".task-item")).toHaveCount(1);
    await expect(page.locator(".task-title")).toContainText("Task in range");
  });

  test("should handle date format correctly in task display", async ({
    page,
  }) => {
    // Add task with specific date
    await page.fill("#taskTitle", "Date format test");
    await page.fill("#taskDueDate", "2024-12-25");
    await page.click('button[type="submit"]');

    // Verify date is displayed in correct format
    await expect(page.locator(".task-meta")).toContainText("Due: 12/25/2024");
  });

  test("complete calendar workflow: create, filter, complete, and delete", async ({
    page,
  }) => {
    // Add multiple tasks with different due dates
    await page.fill("#taskTitle", "Christmas shopping");
    await page.fill("#taskDescription", "Buy presents");
    await page.fill("#taskDueDate", "2024-12-20");
    await page.click('button[type="submit"]');

    await page.fill("#taskTitle", "New Year party planning");
    await page.fill("#taskDescription", "Plan celebration");
    await page.fill("#taskDueDate", "2024-12-30");
    await page.click('button[type="submit"]');

    await page.fill("#taskTitle", "Old task");
    await page.fill("#taskDueDate", "2024-01-01");
    await page.click('button[type="submit"]');

    // Filter to December tasks only
    await page.fill("#filterStartDate", "2024-12-01");
    await page.fill("#filterEndDate", "2024-12-31");
    await page.click("#applyFilterBtn");

    // Verify only December tasks are visible
    await expect(page.locator(".task-item")).toHaveCount(2);

    // Complete one task
    await page.click(".task-item .btn-complete");
    await expect(page.locator(".task-item.completed")).toHaveCount(1);

    // Delete the completed task
    page.on("dialog", (dialog) => dialog.accept());
    await page.click(".task-item.completed .btn-delete");

    // Verify one task remains
    await expect(page.locator(".task-item")).toHaveCount(1);

    // Clear filter to see all remaining tasks
    await page.click("#clearFilterBtn");
    await expect(page.locator(".task-item")).toHaveCount(2);
  });
});
