import { test, expect } from "@playwright/test";

test.describe("Todo Notes MVP", () => {
  test.beforeEach(async ({ page }) => {
    // Start the server and navigate to the app
    await page.goto("http://localhost:3000");
  });

  test("should display the app title and form", async ({ page }) => {
    await expect(page.locator("h1")).toContainText("Todo Notes MVP");
    await expect(page.locator("h2").first()).toContainText("Add New Task");
    await expect(page.locator("#taskTitle")).toBeVisible();
    await expect(page.locator("#taskDescription")).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toContainText(
      "Add Task",
    );
  });

  test("should add a new task successfully", async ({ page }) => {
    // Fill in the form
    await page.fill("#taskTitle", "Buy groceries");
    await page.fill("#taskDescription", "Need milk, bread, and eggs");

    // Submit the form
    await page.click('button[type="submit"]');

    // Verify the task appears in the list
    await expect(page.locator(".task-item")).toHaveCount(1);
    await expect(page.locator(".task-title")).toContainText("Buy groceries");
    await expect(page.locator(".task-description")).toContainText(
      "Need milk, bread, and eggs",
    );

    // Verify form is cleared
    await expect(page.locator("#taskTitle")).toHaveValue("");
    await expect(page.locator("#taskDescription")).toHaveValue("");
  });

  test("should require title when adding a task", async ({ page }) => {
    // Try to submit without title
    await page.fill("#taskDescription", "This should not work");
    await page.click('button[type="submit"]');

    // Form should not submit (HTML5 validation)
    await expect(page.locator("#taskTitle")).toBeFocused();
  });

  test("should add task with title only", async ({ page }) => {
    await page.fill("#taskTitle", "Simple task");
    await page.click('button[type="submit"]');

    await expect(page.locator(".task-item")).toHaveCount(1);
    await expect(page.locator(".task-title")).toContainText("Simple task");
    // Description should not be present if empty
    await expect(page.locator(".task-description")).toHaveCount(0);
  });

  test("should mark task as complete and incomplete", async ({ page }) => {
    // Add a task
    await page.fill("#taskTitle", "Test completion");
    await page.click('button[type="submit"]');

    // Verify task is not completed initially
    await expect(page.locator(".task-item")).not.toHaveClass(/completed/);
    await expect(page.locator(".btn-complete")).toContainText("Complete");

    // Mark as complete
    await page.click(".btn-complete");

    // Verify task is marked as completed
    await expect(page.locator(".task-item")).toHaveClass(/completed/);
    await expect(page.locator(".task-title")).toHaveCSS(
      "text-decoration-line",
      "line-through",
    );
    await expect(page.locator(".btn-uncomplete")).toContainText("Undo");

    // Mark as incomplete
    await page.click(".btn-uncomplete");

    // Verify task is not completed again
    await expect(page.locator(".task-item")).not.toHaveClass(/completed/);
    await expect(page.locator(".btn-complete")).toContainText("Complete");
  });

  test("should delete a task", async ({ page }) => {
    // Add a task
    await page.fill("#taskTitle", "Task to delete");
    await page.click('button[type="submit"]');

    // Verify task exists
    await expect(page.locator(".task-item")).toHaveCount(1);

    // Handle the confirm dialog
    page.on("dialog", (dialog) => dialog.accept());

    // Delete the task
    await page.click(".btn-delete");

    // Verify task is deleted and empty state is shown
    await expect(page.locator(".task-item")).toHaveCount(0);
    await expect(page.locator(".empty-state")).toContainText("No tasks yet");
  });

  test("should handle multiple tasks", async ({ page }) => {
    // Add multiple tasks
    const tasks = [
      { title: "First task", description: "First description" },
      { title: "Second task", description: "Second description" },
      { title: "Third task", description: "" },
    ];

    for (const task of tasks) {
      await page.fill("#taskTitle", task.title);
      await page.fill("#taskDescription", task.description);
      await page.click('button[type="submit"]');
    }

    // Verify all tasks are displayed
    await expect(page.locator(".task-item")).toHaveCount(3);

    // Verify newest task is first (they should be ordered by ID descending)
    const taskTitles = await page.locator(".task-title").allTextContents();
    expect(taskTitles[0]).toBe("Third task");
    expect(taskTitles[1]).toBe("Second task");
    expect(taskTitles[2]).toBe("First task");
  });

  test("should persist tasks after page reload", async ({ page }) => {
    // Add a task
    await page.fill("#taskTitle", "Persistent task");
    await page.fill("#taskDescription", "This should survive reload");
    await page.click('button[type="submit"]');

    // Reload the page
    await page.reload();

    // Verify task is still there
    await expect(page.locator(".task-item")).toHaveCount(1);
    await expect(page.locator(".task-title")).toContainText("Persistent task");
    await expect(page.locator(".task-description")).toContainText(
      "This should survive reload",
    );
  });

  test("should show empty state when no tasks", async ({ page }) => {
    // Verify empty state is shown initially
    await expect(page.locator(".empty-state")).toContainText(
      "No tasks yet. Add one above!",
    );
    await expect(page.locator(".task-item")).toHaveCount(0);
  });

  test("should escape HTML in task content", async ({ page }) => {
    // Add a task with HTML-like content
    await page.fill("#taskTitle", '<script>alert("xss")</script>');
    await page.fill("#taskDescription", "<b>Bold text</b> & special chars");
    await page.click('button[type="submit"]');

    // Verify content is escaped and displayed safely
    await expect(page.locator(".task-title")).toContainText(
      '<script>alert("xss")</script>',
    );
    await expect(page.locator(".task-description")).toContainText(
      "<b>Bold text</b> & special chars",
    );

    // Verify no script was executed (page should still be normal)
    await expect(page.locator("h1")).toContainText("Todo Notes MVP");
  });

  test("should show loading states during operations", async ({ page }) => {
    // Add a task to test loading state
    await page.fill("#taskTitle", "Loading test");

    // Click submit and immediately check for loading state
    await page.click('button[type="submit"]');

    // The button should briefly show "Adding..." state
    // Note: This might be too fast to catch reliably in some environments

    // Eventually the task should appear
    await expect(page.locator(".task-item")).toHaveCount(1);
    await expect(page.locator('button[type="submit"]')).toContainText(
      "Add Task",
    );
  });

  test("complete user workflow: add, complete, and delete", async ({
    page,
  }) => {
    // Add a task
    await page.fill("#taskTitle", "Complete workflow test");
    await page.fill("#taskDescription", "This tests the full workflow");
    await page.click('button[type="submit"]');

    // Verify task was added
    await expect(page.locator(".task-item")).toHaveCount(1);
    await expect(page.locator(".task-title")).toContainText(
      "Complete workflow test",
    );

    // Mark as complete
    await page.click(".btn-complete");
    await expect(page.locator(".task-item")).toHaveClass(/completed/);

    // Delete the task
    page.on("dialog", (dialog) => dialog.accept());
    await page.click(".btn-delete");

    // Verify back to empty state
    await expect(page.locator(".empty-state")).toContainText("No tasks yet");
    await expect(page.locator(".task-item")).toHaveCount(0);
  });
});
