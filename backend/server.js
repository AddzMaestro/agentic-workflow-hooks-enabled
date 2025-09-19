import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import multer from "multer";
import Database from "./db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize database
const database = new Database();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../uploads/images"));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  // Accept only image files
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

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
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
app.post("/api/tasks/:id/image", upload.single("image"), async (req, res) => {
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
});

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
      const imagePath = path.join(__dirname, "..", task.image_url);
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

// Task endpoints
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

// Serve frontend at root
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// Initialize database and start server
async function startServer() {
  try {
    await database.initialize();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      console.log(`API endpoints available at http://localhost:${PORT}/api/`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on("SIGINT", () => {
  console.log("\nShutting down server...");
  database.close();
  process.exit(0);
});

process.on("SIGTERM", () => {
  console.log("\nShutting down server...");
  database.close();
  process.exit(0);
});

startServer();
