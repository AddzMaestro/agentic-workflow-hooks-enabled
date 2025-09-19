import { describe, it, expect, beforeEach, afterEach } from "vitest";
import request from "supertest";
import express from "express";
import cors from "cors";
import multer from "multer";
import Database from "./db.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

describe("API Server", () => {
  let app;
  let database;
  const testDbPath = path.join(__dirname, "test_api.db");
  const testUploadsDir = path.join(__dirname, "../test_uploads/images");

  beforeEach(async () => {
    // Clean up any existing test database
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }

    // Create test uploads directory
    if (!fs.existsSync(testUploadsDir)) {
      fs.mkdirSync(testUploadsDir, { recursive: true });
    }

    // Initialize database
    database = new Database(testDbPath);
    await database.initialize();

    // Configure multer for test uploads
    const storage = multer.diskStorage({
      destination: (req, file, cb) => {
        cb(null, testUploadsDir);
      },
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
      },
    });

    const fileFilter = (req, file, cb) => {
      if (file.mimetype.startsWith("image/")) {
        cb(null, true);
      } else {
        cb(new Error("Only image files are allowed"), false);
      }
    };

    const upload = multer({
      storage: storage,
      fileFilter: fileFilter,
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
      },
    });

    // Create express app with same configuration as server
    app = express();
    app.use(cors());
    app.use(express.json());
    app.use(
      "/uploads",
      express.static(path.join(__dirname, "../test_uploads")),
    );

    // Health check endpoint
    app.get("/api/health", (req, res) => {
      res.json({ status: "OK", timestamp: new Date().toISOString() });
    });

    // Task endpoints (copied from server.js)
    app.get("/api/tasks", async (req, res) => {
      try {
        const { startDate, endDate } = req.query;
        const tasks = await database.getTasks(startDate, endDate);
        res.json(tasks);
      } catch (error) {
        console.error("Error getting tasks:", error);
        res.status(500).json({ error: "Failed to retrieve tasks" });
      }
    });

    // Image upload endpoint
    app.post("/api/upload/image", upload.single("image"), (req, res) => {
      try {
        if (!req.file) {
          return res.status(400).json({ error: "No image file uploaded" });
        }

        const imageUrl = `/uploads/images/${req.file.filename}`;
        res.json({ imageUrl });
      } catch (error) {
        console.error("Error uploading image:", error);
        res.status(500).json({ error: "Failed to upload image" });
      }
    });

    // Add image to task endpoint
    app.post(
      "/api/tasks/:id/image",
      upload.single("image"),
      async (req, res) => {
        try {
          const { id } = req.params;

          if (!req.file) {
            return res.status(400).json({ error: "No image file uploaded" });
          }

          const imageUrl = `/uploads/images/${req.file.filename}`;
          const task = await database.updateTaskImage(parseInt(id), imageUrl);
          res.json(task);
        } catch (error) {
          console.error("Error adding image to task:", error);
          if (error.message === "Task not found") {
            res.status(404).json({ error: "Task not found" });
          } else {
            res.status(500).json({ error: "Failed to add image to task" });
          }
        }
      },
    );

    // Remove image from task endpoint
    app.delete("/api/tasks/:id/image", async (req, res) => {
      try {
        const { id } = req.params;

        // Get the current task to find the image file
        const tasks = await database.getTasks();
        const task = tasks.find((t) => t.id === parseInt(id));

        if (!task) {
          return res.status(404).json({ error: "Task not found" });
        }

        // Delete the image file if it exists
        if (task.image_url) {
          const imagePath = path.join(
            __dirname,
            "..",
            "test_uploads",
            "images",
            path.basename(task.image_url),
          );
          if (fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
          }
        }

        // Update task to remove image URL
        const updatedTask = await database.updateTaskImage(parseInt(id), null);
        res.json(updatedTask);
      } catch (error) {
        console.error("Error removing image from task:", error);
        if (error.message === "Task not found") {
          res.status(404).json({ error: "Task not found" });
        } else {
          res.status(500).json({ error: "Failed to remove image from task" });
        }
      }
    });

    app.post("/api/tasks", async (req, res) => {
      try {
        const { title, description, due_date, image_url } = req.body;

        if (!title || title.trim() === "") {
          return res.status(400).json({ error: "Title is required" });
        }

        // Validate due_date format if provided
        if (due_date && !/^\d{4}-\d{2}-\d{2}$/.test(due_date)) {
          return res
            .status(400)
            .json({ error: "Due date must be in YYYY-MM-DD format" });
        }

        const task = await database.addTask(
          title,
          description || "",
          due_date,
          image_url,
        );
        res.status(201).json(task);
      } catch (error) {
        console.error("Error creating task:", error);
        res.status(500).json({ error: "Failed to create task" });
      }
    });

    app.put("/api/tasks/:id", async (req, res) => {
      try {
        const { id } = req.params;
        const { completed } = req.body;

        if (typeof completed !== "boolean") {
          return res.status(400).json({ error: "Completed must be a boolean" });
        }

        const task = await database.updateTask(parseInt(id), completed);
        res.json(task);
      } catch (error) {
        console.error("Error updating task:", error);
        if (error.message === "Task not found") {
          res.status(404).json({ error: "Task not found" });
        } else {
          res.status(500).json({ error: "Failed to update task" });
        }
      }
    });

    app.delete("/api/tasks/:id", async (req, res) => {
      try {
        const { id } = req.params;
        await database.deleteTask(parseInt(id));
        res.status(204).send();
      } catch (error) {
        console.error("Error deleting task:", error);
        if (error.message === "Task not found") {
          res.status(404).json({ error: "Task not found" });
        } else {
          res.status(500).json({ error: "Failed to delete task" });
        }
      }
    });
  });

  afterEach(async () => {
    if (database) {
      database.close();
    }

    // Clean up test database
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }

    // Clean up test uploads directory
    if (fs.existsSync(testUploadsDir)) {
      const files = fs.readdirSync(testUploadsDir);
      for (const file of files) {
        fs.unlinkSync(path.join(testUploadsDir, file));
      }
      fs.rmdirSync(testUploadsDir, { recursive: true });
    }
  });

  describe("POST /api/tasks", () => {
    it("should create a task with due date", async () => {
      const taskData = {
        title: "Test task",
        description: "Test description",
        due_date: "2024-12-25",
      };

      const response = await request(app)
        .post("/api/tasks")
        .send(taskData)
        .expect(201);

      expect(response.body).toEqual({
        id: 1,
        title: "Test task",
        description: "Test description",
        completed: false,
        created_at: expect.any(String),
        due_date: "2024-12-25",
        image_url: null,
      });
    });

    it("should create a task without due date", async () => {
      const taskData = {
        title: "Test task",
        description: "Test description",
      };

      const response = await request(app)
        .post("/api/tasks")
        .send(taskData)
        .expect(201);

      expect(response.body.due_date).toBeNull();
    });

    it("should validate due date format", async () => {
      const taskData = {
        title: "Test task",
        due_date: "invalid-date",
      };

      const response = await request(app)
        .post("/api/tasks")
        .send(taskData)
        .expect(400);

      expect(response.body.error).toBe("Due date must be in YYYY-MM-DD format");
    });

    it("should require title field", async () => {
      const taskData = {
        description: "Test description",
        due_date: "2024-12-25",
      };

      const response = await request(app)
        .post("/api/tasks")
        .send(taskData)
        .expect(400);

      expect(response.body.error).toBe("Title is required");
    });

    it("should create a task with image URL", async () => {
      const taskData = {
        title: "Test task with image",
        description: "Test description",
        image_url: "/uploads/images/test-image.jpg",
      };

      const response = await request(app)
        .post("/api/tasks")
        .send(taskData)
        .expect(201);

      expect(response.body).toEqual({
        id: 1,
        title: "Test task with image",
        description: "Test description",
        completed: false,
        created_at: expect.any(String),
        due_date: null,
        image_url: "/uploads/images/test-image.jpg",
      });
    });
  });

  describe("Image Upload Endpoints", () => {
    it("should upload an image file", async () => {
      // Create a simple test image buffer
      const testImageBuffer = Buffer.from(
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==".split(
          ",",
        )[1],
        "base64",
      );

      const response = await request(app)
        .post("/api/upload/image")
        .attach("image", testImageBuffer, "test.png")
        .expect(200);

      expect(response.body).toHaveProperty("imageUrl");
      expect(response.body.imageUrl).toMatch(/^\/uploads\/images\/.+\.png$/);
    });

    it("should reject non-image files", async () => {
      const textBuffer = Buffer.from("This is not an image");

      await request(app)
        .post("/api/upload/image")
        .attach("image", textBuffer, "test.txt")
        .expect(500); // Multer error handling
    });

    it("should require image file for upload", async () => {
      const response = await request(app).post("/api/upload/image").expect(400);

      expect(response.body.error).toBe("No image file uploaded");
    });

    it("should add image to existing task", async () => {
      // First create a task
      const task = await database.addTask("Test task", "Description", null);

      const testImageBuffer = Buffer.from(
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==".split(
          ",",
        )[1],
        "base64",
      );

      const response = await request(app)
        .post(`/api/tasks/${task.id}/image`)
        .attach("image", testImageBuffer, "test.png")
        .expect(200);

      expect(response.body.image_url).toMatch(/^\/uploads\/images\/.+\.png$/);
      expect(response.body.title).toBe("Test task");
    });

    it("should return 404 when adding image to non-existent task", async () => {
      const testImageBuffer = Buffer.from(
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==".split(
          ",",
        )[1],
        "base64",
      );

      const response = await request(app)
        .post("/api/tasks/999/image")
        .attach("image", testImageBuffer, "test.png")
        .expect(404);

      expect(response.body.error).toBe("Task not found");
    });

    it("should remove image from task", async () => {
      // First create a task with an image
      const task = await database.addTask(
        "Test task",
        "Description",
        null,
        "/uploads/images/test.png",
      );

      // Create a mock image file for cleanup test
      const mockImagePath = path.join(testUploadsDir, "test.png");
      fs.writeFileSync(mockImagePath, "mock image content");

      const response = await request(app)
        .delete(`/api/tasks/${task.id}/image`)
        .expect(200);

      expect(response.body.image_url).toBeNull();
      expect(response.body.title).toBe("Test task");
      expect(fs.existsSync(mockImagePath)).toBe(false);
    });

    it("should return 404 when removing image from non-existent task", async () => {
      const response = await request(app)
        .delete("/api/tasks/999/image")
        .expect(404);

      expect(response.body.error).toBe("Task not found");
    });
  });

  describe("GET /api/tasks", () => {
    beforeEach(async () => {
      // Create test tasks with different due dates
      await database.addTask("Old task", "", "2024-01-01");
      await database.addTask("Recent task", "", "2024-06-15");
      await database.addTask("Future task", "", "2024-12-25");
      await database.addTask("No due date task", "");
    });

    it("should return all tasks when no filter applied", async () => {
      const response = await request(app).get("/api/tasks").expect(200);

      expect(response.body).toHaveLength(4);
    });

    it("should filter tasks by start date", async () => {
      const response = await request(app)
        .get("/api/tasks?startDate=2024-06-01")
        .expect(200);

      expect(response.body).toHaveLength(2);
      expect(response.body.map((t) => t.title)).toEqual([
        "Future task",
        "Recent task",
      ]);
    });

    it("should filter tasks by end date", async () => {
      const response = await request(app)
        .get("/api/tasks?endDate=2024-06-30")
        .expect(200);

      expect(response.body).toHaveLength(2);
      expect(response.body.map((t) => t.title)).toEqual([
        "Recent task",
        "Old task",
      ]);
    });

    it("should filter tasks by date range", async () => {
      const response = await request(app)
        .get("/api/tasks?startDate=2024-06-01&endDate=2024-06-30")
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].title).toBe("Recent task");
    });

    it("should exclude tasks without due dates when filtering", async () => {
      const response = await request(app)
        .get("/api/tasks?startDate=2024-01-01&endDate=2024-12-31")
        .expect(200);

      expect(response.body).toHaveLength(3);
      expect(response.body.map((t) => t.title)).not.toContain(
        "No due date task",
      );
    });
  });

  describe("Health check", () => {
    it("should return OK status", async () => {
      const response = await request(app).get("/api/health").expect(200);

      expect(response.body).toEqual({
        status: "OK",
        timestamp: expect.any(String),
      });
    });
  });
});
