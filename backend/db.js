import sqlite3 from "sqlite3";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

class Database {
  constructor(dbPath = null) {
    this.db = null;
    this.dbPath = dbPath || join(__dirname, "tasks.db");
  }

  async initialize() {
    return new Promise((resolve, reject) => {
      const dbPath = this.dbPath;
      this.db = new sqlite3.Database(dbPath, (err) => {
        if (err) {
          console.error("Error opening database:", err);
          reject(err);
        } else {
          console.log("Connected to SQLite database");
          this.createTables()
            .then(() => this.runMigrations())
            .then(resolve)
            .catch(reject);
        }
      });
    });
  }

  async createTables() {
    return new Promise((resolve, reject) => {
      const createTasksTable = `
        CREATE TABLE IF NOT EXISTS tasks (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT,
          completed BOOLEAN DEFAULT FALSE,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          due_date DATE,
          image_url TEXT
        )
      `;

      this.db.run(createTasksTable, (err) => {
        if (err) {
          console.error("Error creating tasks table:", err);
          reject(err);
        } else {
          console.log("Tasks table ready");
          resolve();
        }
      });
    });
  }

  async runMigrations() {
    return new Promise((resolve, reject) => {
      // Check if due_date and image_url columns exist
      this.db.all("PRAGMA table_info(tasks)", (err, columns) => {
        if (err) {
          reject(err);
          return;
        }

        const hasDueDate = columns.some((col) => col.name === "due_date");
        const hasImageUrl = columns.some((col) => col.name === "image_url");

        const migrations = [];

        if (!hasDueDate) {
          migrations.push({
            name: "due_date",
            sql: "ALTER TABLE tasks ADD COLUMN due_date DATE",
          });
        }

        if (!hasImageUrl) {
          migrations.push({
            name: "image_url",
            sql: "ALTER TABLE tasks ADD COLUMN image_url TEXT",
          });
        }

        if (migrations.length === 0) {
          console.log("Database schema is up to date");
          resolve();
          return;
        }

        // Run migrations sequentially
        const runMigration = (index) => {
          if (index >= migrations.length) {
            console.log("All migrations completed");
            resolve();
            return;
          }

          const migration = migrations[index];
          console.log(`Adding ${migration.name} column to tasks table`);

          this.db.run(migration.sql, (err) => {
            if (err) {
              console.error(`Error adding ${migration.name} column:`, err);
              reject(err);
            } else {
              console.log(
                `Migration completed: ${migration.name} column added`,
              );
              runMigration(index + 1);
            }
          });
        };

        runMigration(0);
      });
    });
  }

  async addTask(title, description = "", dueDate = null, imageUrl = null) {
    return new Promise((resolve, reject) => {
      if (!title || title.trim() === "") {
        reject(new Error("Title is required"));
        return;
      }

      const sql =
        "INSERT INTO tasks (title, description, due_date, image_url) VALUES (?, ?, ?, ?)";
      this.db.run(
        sql,
        [title.trim(), description, dueDate, imageUrl],
        function (err) {
          if (err) {
            reject(err);
          } else {
            resolve({
              id: this.lastID,
              title: title.trim(),
              description,
              completed: false,
              created_at: new Date().toISOString(),
              due_date: dueDate,
              image_url: imageUrl,
            });
          }
        },
      );
    });
  }

  async getTasks(startDate = null, endDate = null) {
    return new Promise((resolve, reject) => {
      let sql = "SELECT * FROM tasks";
      let params = [];

      if (startDate && endDate) {
        sql += " WHERE due_date BETWEEN ? AND ?";
        params = [startDate, endDate];
      } else if (startDate) {
        sql += " WHERE due_date >= ?";
        params = [startDate];
      } else if (endDate) {
        sql += " WHERE due_date <= ?";
        params = [endDate];
      }

      sql += " ORDER BY id DESC";

      this.db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(
            rows.map((row) => ({
              ...row,
              completed: Boolean(row.completed),
            })),
          );
        }
      });
    });
  }

  async updateTask(id, completed) {
    return new Promise((resolve, reject) => {
      const sql = "UPDATE tasks SET completed = ? WHERE id = ?";
      const db = this.db;
      this.db.run(sql, [completed, id], function (err) {
        if (err) {
          reject(err);
        } else if (this.changes === 0) {
          reject(new Error("Task not found"));
        } else {
          // Get the updated task
          const selectSql = "SELECT * FROM tasks WHERE id = ?";
          db.get(selectSql, [id], (err, row) => {
            if (err) {
              reject(err);
            } else {
              resolve({
                ...row,
                completed: Boolean(row.completed),
              });
            }
          });
        }
      });
    });
  }

  async updateTaskImage(id, imageUrl) {
    return new Promise((resolve, reject) => {
      const sql = "UPDATE tasks SET image_url = ? WHERE id = ?";
      const db = this.db;
      this.db.run(sql, [imageUrl, id], function (err) {
        if (err) {
          reject(err);
        } else if (this.changes === 0) {
          reject(new Error("Task not found"));
        } else {
          // Get the updated task
          const selectSql = "SELECT * FROM tasks WHERE id = ?";
          db.get(selectSql, [id], (err, row) => {
            if (err) {
              reject(err);
            } else {
              resolve({
                ...row,
                completed: Boolean(row.completed),
              });
            }
          });
        }
      });
    });
  }

  async deleteTask(id) {
    return new Promise((resolve, reject) => {
      const sql = "DELETE FROM tasks WHERE id = ?";
      this.db.run(sql, [id], function (err) {
        if (err) {
          reject(err);
        } else if (this.changes === 0) {
          reject(new Error("Task not found"));
        } else {
          resolve(true);
        }
      });
    });
  }

  close() {
    if (this.db) {
      this.db.close((err) => {
        if (err) {
          console.error("Error closing database:", err);
        } else {
          console.log("Database connection closed");
        }
      });
    }
  }
}

export default Database;
