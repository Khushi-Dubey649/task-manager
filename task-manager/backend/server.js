const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;
const TASKS_FILE = path.join(__dirname, "tasks.json");

// Middleware
app.use(cors());
app.use(express.json());

// Helper: Read tasks from file
const readTasks = () => {
  const data = fs.readFileSync(TASKS_FILE, "utf-8");
  return JSON.parse(data);
};

// Helper: Write tasks to file
const writeTasks = (tasks) => {
  fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2));
};

// Test route
app.get("/", (req, res) => {
  res.json({ message: "Task Manager API is running!" });
});

// 1. GET all tasks
app.get("/tasks", (req, res) => {
  const tasks = readTasks();
  res.json(tasks);
});

// 2. POST a new task (Create)
app.post("/tasks", (req, res) => {
  const tasks = readTasks();
  
  const newTask = {
    id: Date.now().toString(),
    title: req.body.title,
    description: req.body.description || "", // Accept description or default to empty string
    dueDate: req.body.dueDate || "",         // Accept dueDate (YYYY-MM-DD string) or default to empty string
    completed: false
  };
  
  tasks.push(newTask);
  writeTasks(tasks);
  res.status(201).json(newTask);
});
// app.post("/tasks", (req, res) => {
//   const tasks = readTasks();
//   const newTask = {
//     id: Date.now().toString(), // Generates a unique ID
//     title: req.body.title,
//     completed: false
//   };
  
//   tasks.push(newTask);
//   writeTasks(tasks);
//   res.status(201).json(newTask);
// });

// 3. PUT update a task's status (Update)
app.put("/tasks/:id", (req, res) => {
  const tasks = readTasks();
  const { id } = req.params;
  const taskIndex = tasks.findIndex(t => t.id === id);

  if (taskIndex !== -1) {
    // Toggle completed status or update title if provided
    tasks[taskIndex].completed = req.body.completed !== undefined ? req.body.completed : tasks[taskIndex].completed;
    if (req.body.title) tasks[taskIndex].title = req.body.title;
    
    writeTasks(tasks);
    res.json(tasks[taskIndex]);
  } else {
    res.status(404).json({ message: "Task not found" });
  }
});

// 4. DELETE a task (Delete)
app.delete("/tasks/:id", (req, res) => {
  let tasks = readTasks();
  const { id } = req.params;
  
  const updatedTasks = tasks.filter(t => t.id !== id);
  
  if (tasks.length !== updatedTasks.length) {
    writeTasks(updatedTasks);
    res.json({ message: "Task deleted successfully" });
  } else {
    res.status(404).json({ message: "Task not found" });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});