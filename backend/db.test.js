import { describe, it, expect, beforeEach, afterEach } from "vitest";
import Database from "./db.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

describe("Database", () => {
  let database;
  const testDbPath = path.join(__dirname, "test_tasks.db");

  beforeEach(async () => {
    // Clean up any existing test database
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }

    database = new Database(testDbPath);
    await database.initialize();
  });

  afterEach(async () => {
    if (database) {
      database.close();
    }

    // Clean up test database
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }
  });

  describe("addTask", () => {
    it("should create a task with title and description", async () => {
      const task = await database.addTask(
        "Buy milk",
        "Low-fat milk from store",
      );

      expect(task).toEqual({
        id: 1,
        title: "Buy milk",
        description: "Low-fat milk from store",
        completed: false,
        created_at: expect.any(String),
        due_date: null,
        image_url: null,
      });
    });

    it("should create a task with title only", async () => {
      const task = await database.addTask("Buy milk");

      expect(task).toEqual({
        id: 1,
        title: "Buy milk",
        description: "",
        completed: false,
        created_at: expect.any(String),
        due_date: null,
        image_url: null,
      });
    });

    it("should trim title whitespace", async () => {
      const task = await database.addTask("  Buy milk  ");

      expect(task.title).toBe("Buy milk");
    });

    it("should reject empty title", async () => {
      await expect(database.addTask("")).rejects.toThrow("Title is required");
      await expect(database.addTask("   ")).rejects.toThrow(
        "Title is required",
      );
      await expect(database.addTask(null)).rejects.toThrow("Title is required");
      await expect(database.addTask(undefined)).rejects.toThrow(
        "Title is required",
      );
    });

    it("should create a task with due date", async () => {
      const task = await database.addTask("Buy milk", "", "2024-12-25");

      expect(task).toEqual({
        id: 1,
        title: "Buy milk",
        description: "",
        completed: false,
        created_at: expect.any(String),
        due_date: "2024-12-25",
        image_url: null,
      });
    });

    it("should create a task with title, description, and due date", async () => {
      const task = await database.addTask(
        "Buy milk",
        "From grocery store",
        "2024-12-25",
      );

      expect(task).toEqual({
        id: 1,
        title: "Buy milk",
        description: "From grocery store",
        completed: false,
        created_at: expect.any(String),
        due_date: "2024-12-25",
        image_url: null,
      });
    });

    it("should create a task with image URL", async () => {
      const task = await database.addTask(
        "Buy milk",
        "From grocery store",
        "2024-12-25",
        "/uploads/images/milk.jpg",
      );

      expect(task).toEqual({
        id: 1,
        title: "Buy milk",
        description: "From grocery store",
        completed: false,
        created_at: expect.any(String),
        due_date: "2024-12-25",
        image_url: "/uploads/images/milk.jpg",
      });
    });

    it("should create a task with only title and image URL", async () => {
      const task = await database.addTask(
        "Visual task",
        "",
        null,
        "/uploads/images/visual.png",
      );

      expect(task).toEqual({
        id: 1,
        title: "Visual task",
        description: "",
        completed: false,
        created_at: expect.any(String),
        due_date: null,
        image_url: "/uploads/images/visual.png",
      });
    });
  });

  describe("getTasks", () => {
    it("should return empty array when no tasks", async () => {
      const tasks = await database.getTasks();
      expect(tasks).toEqual([]);
    });

    it("should return tasks in descending order by id", async () => {
      await database.addTask("First task");
      await new Promise((resolve) => setTimeout(resolve, 10));
      await database.addTask("Second task");
      await new Promise((resolve) => setTimeout(resolve, 10));
      await database.addTask("Third task");

      const tasks = await database.getTasks();

      expect(tasks).toHaveLength(3);
      expect(tasks[0].title).toBe("Third task");
      expect(tasks[1].title).toBe("Second task");
      expect(tasks[2].title).toBe("First task");
    });

    it("should return completed as boolean", async () => {
      await database.addTask("Test task");
      const tasks = await database.getTasks();

      expect(tasks[0].completed).toBe(false);
      expect(typeof tasks[0].completed).toBe("boolean");
    });

    it("should filter tasks by start date", async () => {
      await database.addTask("Old task", "", "2024-01-01");
      await database.addTask("Recent task", "", "2024-12-01");
      await database.addTask("Future task", "", "2025-01-01");

      const tasks = await database.getTasks("2024-12-01");
      expect(tasks).toHaveLength(2);
      expect(tasks.map((t) => t.title)).toEqual(["Future task", "Recent task"]);
    });

    it("should filter tasks by end date", async () => {
      await database.addTask("Old task", "", "2024-01-01");
      await database.addTask("Recent task", "", "2024-12-01");
      await database.addTask("Future task", "", "2025-01-01");

      const tasks = await database.getTasks(null, "2024-12-01");
      expect(tasks).toHaveLength(2);
      expect(tasks.map((t) => t.title)).toEqual(["Recent task", "Old task"]);
    });

    it("should filter tasks by date range", async () => {
      await database.addTask("Old task", "", "2024-01-01");
      await database.addTask("In range 1", "", "2024-06-01");
      await database.addTask("In range 2", "", "2024-08-01");
      await database.addTask("Future task", "", "2025-01-01");

      const tasks = await database.getTasks("2024-05-01", "2024-09-01");
      expect(tasks).toHaveLength(2);
      expect(tasks.map((t) => t.title)).toEqual(["In range 2", "In range 1"]);
    });

    it("should include tasks without due dates when no filter applied", async () => {
      await database.addTask("No due date task");
      await database.addTask("With due date task", "", "2024-12-01");

      const tasks = await database.getTasks();
      expect(tasks).toHaveLength(2);
    });

    it("should exclude tasks without due dates when filter applied", async () => {
      await database.addTask("No due date task");
      await database.addTask("With due date task", "", "2024-12-01");

      const tasks = await database.getTasks("2024-01-01", "2024-12-31");
      expect(tasks).toHaveLength(1);
      expect(tasks[0].title).toBe("With due date task");
    });
  });

  describe("updateTask", () => {
    it("should mark task as completed", async () => {
      const task = await database.addTask("Test task");
      const updatedTask = await database.updateTask(task.id, true);

      expect(updatedTask.completed).toBe(true);
      expect(updatedTask.id).toBe(task.id);
      expect(updatedTask.title).toBe("Test task");
    });

    it("should mark task as incomplete", async () => {
      const task = await database.addTask("Test task");
      await database.updateTask(task.id, true);
      const updatedTask = await database.updateTask(task.id, false);

      expect(updatedTask.completed).toBe(false);
    });

    it("should reject invalid task ID", async () => {
      await expect(database.updateTask(999, true)).rejects.toThrow(
        "Task not found",
      );
    });
  });

  describe("updateTaskImage", () => {
    it("should add image to existing task", async () => {
      const task = await database.addTask("Test task");
      const updatedTask = await database.updateTaskImage(
        task.id,
        "/uploads/images/test.jpg",
      );

      expect(updatedTask.image_url).toBe("/uploads/images/test.jpg");
      expect(updatedTask.id).toBe(task.id);
      expect(updatedTask.title).toBe("Test task");
    });

    it("should update existing image URL", async () => {
      const task = await database.addTask(
        "Test task",
        "",
        null,
        "/uploads/images/old.jpg",
      );
      const updatedTask = await database.updateTaskImage(
        task.id,
        "/uploads/images/new.jpg",
      );

      expect(updatedTask.image_url).toBe("/uploads/images/new.jpg");
    });

    it("should remove image from task", async () => {
      const task = await database.addTask(
        "Test task",
        "",
        null,
        "/uploads/images/test.jpg",
      );
      const updatedTask = await database.updateTaskImage(task.id, null);

      expect(updatedTask.image_url).toBeNull();
      expect(updatedTask.title).toBe("Test task");
    });

    it("should reject invalid task ID", async () => {
      await expect(
        database.updateTaskImage(999, "/uploads/images/test.jpg"),
      ).rejects.toThrow("Task not found");
    });
  });

  describe("deleteTask", () => {
    it("should delete existing task", async () => {
      const task = await database.addTask("Test task");
      const result = await database.deleteTask(task.id);

      expect(result).toBe(true);

      const tasks = await database.getTasks();
      expect(tasks).toHaveLength(0);
    });

    it("should reject invalid task ID", async () => {
      await expect(database.deleteTask(999)).rejects.toThrow("Task not found");
    });
  });

  describe("data persistence", () => {
    it("should persist data across database instances", async () => {
      await database.addTask("Persistent task");
      database.close();

      const newDatabase = new Database(testDbPath);
      await newDatabase.initialize();

      const tasks = await newDatabase.getTasks();
      expect(tasks).toHaveLength(1);
      expect(tasks[0].title).toBe("Persistent task");

      newDatabase.close();
    });
  });
});
