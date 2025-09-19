import { test, expect } from "@playwright/test";

test.describe("Image Upload Functionality", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("http://localhost:3000");
  });

  test("should display image upload field in the form", async ({ page }) => {
    await expect(page.locator('label[for="taskImage"]')).toContainText("Image");
    await expect(page.locator("#taskImage")).toBeVisible();
    await expect(page.locator("#taskImage")).toHaveAttribute("type", "file");
    await expect(page.locator("#taskImage")).toHaveAttribute(
      "accept",
      "image/*",
    );
  });

  test("should preview image when selected", async ({ page }) => {
    // Initially, preview should not be visible
    await expect(page.locator("#imagePreview")).not.toBeVisible();

    // Select an image file
    await page.setInputFiles("#taskImage", {
      name: "test.png",
      mimeType: "image/png",
      buffer: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
        "base64",
      ),
    });

    // Preview should now be visible
    await expect(page.locator("#imagePreview")).toBeVisible();
    await expect(page.locator("#imagePreview")).toHaveAttribute(
      "src",
      /^data:image\/png;base64,/,
    );
  });

  test("should upload image with new task", async ({ page }) => {
    // Fill in task details
    await page.fill("#taskTitle", "Task with image");
    await page.fill("#taskDescription", "This task has an attached image");

    // Add an image
    await page.setInputFiles("#taskImage", {
      name: "test-upload.png",
      mimeType: "image/png",
      buffer: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
        "base64",
      ),
    });

    // Submit the form
    await page.click('button[type="submit"]');

    // Wait for task to appear
    await expect(page.locator(".task-item")).toHaveCount(1);

    // Verify image is displayed in the task
    await expect(page.locator(".task-image")).toBeVisible();
    await expect(page.locator(".task-image")).toHaveAttribute(
      "src",
      /^\/uploads\/images\/.+\.png$/,
    );

    // Verify task content
    await expect(page.locator(".task-title")).toContainText("Task with image");
    await expect(page.locator(".task-description")).toContainText(
      "This task has an attached image",
    );
  });

  test("should open image in modal when clicked", async ({ page }) => {
    // Add a task with image
    await page.fill("#taskTitle", "Click image test");
    await page.setInputFiles("#taskImage", {
      name: "modal-test.png",
      mimeType: "image/png",
      buffer: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
        "base64",
      ),
    });
    await page.click('button[type="submit"]');

    // Wait for task to appear
    await expect(page.locator(".task-item")).toHaveCount(1);

    // Modal should not be visible initially
    await expect(page.locator("#imageModal")).not.toBeVisible();

    // Click on the image
    await page.click(".task-image");

    // Modal should open
    await expect(page.locator("#imageModal")).toBeVisible();
    await expect(page.locator("#modalImage")).toBeVisible();
    await expect(page.locator("#modalImage")).toHaveAttribute(
      "src",
      /^\/uploads\/images\/.+\.png$/,
    );

    // Close modal by clicking the close button
    await page.click(".close");
    await expect(page.locator("#imageModal")).not.toBeVisible();
  });

  test("should close modal when clicking outside", async ({ page }) => {
    // Add a task with image
    await page.fill("#taskTitle", "Modal close test");
    await page.setInputFiles("#taskImage", {
      name: "modal-close.png",
      mimeType: "image/png",
      buffer: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
        "base64",
      ),
    });
    await page.click('button[type="submit"]');

    // Open modal
    await page.click(".task-image");
    await expect(page.locator("#imageModal")).toBeVisible();

    // Click outside the image (on the modal background)
    await page.locator("#imageModal").click({ position: { x: 10, y: 10 } });

    // Modal should close
    await expect(page.locator("#imageModal")).not.toBeVisible();
  });

  test("should remove image from task", async ({ page }) => {
    // Add a task with image
    await page.fill("#taskTitle", "Remove image test");
    await page.setInputFiles("#taskImage", {
      name: "remove-test.png",
      mimeType: "image/png",
      buffer: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
        "base64",
      ),
    });
    await page.click('button[type="submit"]');

    // Wait for task with image
    await expect(page.locator(".task-image")).toBeVisible();
    await expect(page.locator(".btn-remove-image")).toBeVisible();

    // Handle the confirm dialog
    page.on("dialog", (dialog) => dialog.accept());

    // Click remove image button
    await page.click(".btn-remove-image");

    // Wait for image to be removed
    await expect(page.locator(".task-image")).not.toBeVisible();
    await expect(page.locator(".btn-remove-image")).not.toBeVisible();

    // Task should still be there
    await expect(page.locator(".task-item")).toHaveCount(1);
    await expect(page.locator(".task-title")).toContainText(
      "Remove image test",
    );
  });

  test("should add task without image", async ({ page }) => {
    // Add a task without selecting an image
    await page.fill("#taskTitle", "Task without image");
    await page.fill("#taskDescription", "This task has no image");
    await page.click('button[type="submit"]');

    // Verify task appears without image
    await expect(page.locator(".task-item")).toHaveCount(1);
    await expect(page.locator(".task-title")).toContainText(
      "Task without image",
    );
    await expect(page.locator(".task-image")).not.toBeVisible();
    await expect(page.locator(".btn-remove-image")).not.toBeVisible();
  });

  test("should handle multiple tasks with and without images", async ({
    page,
  }) => {
    // Add task without image
    await page.fill("#taskTitle", "No image task");
    await page.click('button[type="submit"]');

    // Add task with image
    await page.fill("#taskTitle", "With image task");
    await page.setInputFiles("#taskImage", {
      name: "multi-test.png",
      mimeType: "image/png",
      buffer: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
        "base64",
      ),
    });
    await page.click('button[type="submit"]');

    // Add another task without image
    await page.fill("#taskTitle", "Another no image task");
    await page.click('button[type="submit"]');

    // Verify we have 3 tasks
    await expect(page.locator(".task-item")).toHaveCount(3);

    // Only the middle task should have an image (newest first order)
    const taskImages = page.locator(".task-image");
    await expect(taskImages).toHaveCount(1);

    // Verify remove button only shows for task with image
    const removeButtons = page.locator(".btn-remove-image");
    await expect(removeButtons).toHaveCount(1);
  });

  test("should persist image after page reload", async ({ page }) => {
    // Add task with image
    await page.fill("#taskTitle", "Persistent image task");
    await page.setInputFiles("#taskImage", {
      name: "persist-test.png",
      mimeType: "image/png",
      buffer: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
        "base64",
      ),
    });
    await page.click('button[type="submit"]');

    // Wait for task with image
    await expect(page.locator(".task-image")).toBeVisible();
    const imageSrc = await page.locator(".task-image").getAttribute("src");

    // Reload the page
    await page.reload();

    // Verify task and image are still there
    await expect(page.locator(".task-item")).toHaveCount(1);
    await expect(page.locator(".task-title")).toContainText(
      "Persistent image task",
    );
    await expect(page.locator(".task-image")).toBeVisible();
    await expect(page.locator(".task-image")).toHaveAttribute("src", imageSrc);
  });

  test("should clear image preview after successful submission", async ({
    page,
  }) => {
    // Select an image
    await page.setInputFiles("#taskImage", {
      name: "clear-test.png",
      mimeType: "image/png",
      buffer: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
        "base64",
      ),
    });

    // Preview should be visible
    await expect(page.locator("#imagePreview")).toBeVisible();

    // Submit task
    await page.fill("#taskTitle", "Clear preview test");
    await page.click('button[type="submit"]');

    // Wait for task to appear
    await expect(page.locator(".task-item")).toHaveCount(1);

    // Preview should be cleared
    await expect(page.locator("#imagePreview")).not.toBeVisible();

    // Image input should be cleared
    const fileInput = page.locator("#taskImage");
    const files = await fileInput.evaluate(
      (input: HTMLInputElement) => input.files?.length || 0,
    );
    expect(files).toBe(0);
  });

  test("complete workflow with image: add, complete, remove image, delete", async ({
    page,
  }) => {
    // Add task with image
    await page.fill("#taskTitle", "Complete image workflow");
    await page.fill("#taskDescription", "Testing full workflow with image");
    await page.setInputFiles("#taskImage", {
      name: "workflow-test.png",
      mimeType: "image/png",
      buffer: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
        "base64",
      ),
    });
    await page.click('button[type="submit"]');

    // Verify task with image was added
    await expect(page.locator(".task-item")).toHaveCount(1);
    await expect(page.locator(".task-image")).toBeVisible();

    // Mark as complete
    await page.click(".btn-complete");
    await expect(page.locator(".task-item")).toHaveClass(/completed/);

    // Remove image
    page.on("dialog", (dialog) => dialog.accept());
    await page.click(".btn-remove-image");
    await expect(page.locator(".task-image")).not.toBeVisible();

    // Delete task
    await page.click(".btn-delete");

    // Verify empty state
    await expect(page.locator(".empty-state")).toContainText("No tasks yet");
    await expect(page.locator(".task-item")).toHaveCount(0);
  });
});
