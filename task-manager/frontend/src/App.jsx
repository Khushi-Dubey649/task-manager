import { useState, useEffect } from "react";
import axios from "axios";

const API_URL = "https://task-manager-api-j18j.onrender.com";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [filter, setFilter] = useState("all"); 
  const [searchQuery, setSearchQuery] = useState("");

  // States for Inline Editing Feature
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editDueDate, setEditDueDate] = useState("");

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await axios.get(API_URL);
      setTasks(response.data);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  const addTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const isDuplicate = tasks.some(
      (task) => task.title.toLowerCase().trim() === title.toLowerCase().trim() && !task.completed
    );

    if (isDuplicate) {
      alert("⚠️ A task with this title already exists and is active!");
      return;
    }

    try {
      const response = await axios.post(API_URL, { title, description, dueDate });
      setTasks([...tasks, response.data]);
      setTitle("");
      setDescription("");
      setDueDate("");
    } catch (error) {
      console.error("Error adding task:", error);
    }
  };

  const toggleTask = async (id, completed) => {
    try {
      const response = await axios.put(`${API_URL}/${id}`, { completed: !completed });
      setTasks(tasks.map((task) => (task.id === id ? response.data : task)));
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const startEdit = (task) => {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description || "");
    setEditDueDate(task.dueDate || "");
  };

  const saveEdit = async (id) => {
    if (!editTitle.trim()) return;
    try {
      const response = await axios.put(`${API_URL}/${id}`, {
        title: editTitle,
        description: editDescription,
        dueDate: editDueDate
      });
      setTasks(tasks.map((task) => (task.id === id ? response.data : task)));
      setEditingId(null);
    } catch (error) {
      console.error("Error saving updated task:", error);
    }
  };

  const deleteTask = async (id) => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      try {
        await axios.delete(`${API_URL}/${id}`);
        setTasks(tasks.filter((task) => task.id !== id));
      } catch (error) {
        console.error("Error deleting task:", error);
      }
    }
  };

  const clearCompletedTasks = async () => {
    const completedTasks = tasks.filter(t => t.completed);
    if (completedTasks.length === 0) return;

    if (window.confirm(`Are you sure you want to delete all ${completedTasks.length} completed tasks?`)) {
      try {
        await Promise.all(completedTasks.map(task => axios.delete(`${API_URL}/${task.id}`)));
        setTasks(tasks.filter(t => !t.completed));
      } catch (error) {
        console.error("Error clearing completed tasks:", error);
      }
    }
  };

  const isOverdue = (dateStr, isCompleted) => {
    if (!dateStr || isCompleted) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0); 
    const taskDate = new Date(dateStr);
    taskDate.setHours(0, 0, 0, 0);
    return taskDate < today;
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === "active") return !task.completed;
    if (filter === "completed") return task.completed;
    return true; 
  }).filter((task) => {
    return task.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
           (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()));
  });

  const completedCount = tasks.filter(t => t.completed).length;

  return (
    <div style={{ maxWidth: "550px", margin: "40px auto", padding: "24px", fontFamily: "'Segoe UI', Roboto, Helvetica, sans-serif", backgroundColor: "#ffffff", borderRadius: "12px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)", color: "#1e293b" }}>
      
      <h1 style={{ textAlign: "center", color: "#1e293b", marginBottom: "24px", fontSize: "28px", fontWeight: "700", letterSpacing: "-0.5px" }}>🎯 Task Manager</h1>
      
      {/* Input Form Card - FIXED COLORS FOR DARK MODE */}
      <form onSubmit={addTask} style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "20px", backgroundColor: "#f8fafc", padding: "16px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
        <input
          type="text"
          placeholder="Task Title (Required)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ padding: "10px 14px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "14px", outline: "none", backgroundColor: "#ffffff", color: "#1e293b" }}
        />
        <input
          type="text"
          placeholder="Task Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={{ padding: "10px 14px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "14px", outline: "none", backgroundColor: "#ffffff", color: "#1e293b" }}
        />
        <div style={{ display: "flex", gap: "12px" }}>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            style={{ padding: "10px 14px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "14px", flex: 1, outline: "none", backgroundColor: "#ffffff", color: "#1e293b" }}
          />
          <button type="submit" style={{ padding: "10px 20px", cursor: "pointer", backgroundColor: "#2563eb", color: "white", border: "none", borderRadius: "6px", fontWeight: "600", fontSize: "14px" }}>Add Task</button>
        </div>
      </form>

      {/* Search Input Bar - FIXED COLORS FOR DARK MODE */}
      <div style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="🔍 Search tasks by title or description..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ width: "100%", padding: "10px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "14px", outline: "none", boxSizing: "border-box", backgroundColor: "#ffffff", color: "#1e293b" }}
        />
      </div>

      {/* Dynamic Counters Grid Box */}
      <div style={{ display: "flex", backgroundColor: "#f1f5f9", borderRadius: "8px", fontSize: "14px", border: "1px solid #e2e8f0", marginBottom: "20px" }}>
        <div style={{ flex: 1, padding: "12px", textAlign: "center", borderRight: "1px solid #e2e8f0", color: "#0f172a" }}>
          🔵 <strong style={{ color: "#2563eb" }}>Active:</strong> {tasks.filter(t => !t.completed).length}
        </div>
        <div style={{ flex: 1, padding: "12px", textAlign: "center", color: "#0f172a" }}>
          ✅ <strong style={{ color: "#16a34a" }}>Completed:</strong> {completedCount}
        </div>
      </div>

      {/* Filters Toolbar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", gap: "10px" }}>
        <div style={{ display: "flex", gap: "6px", backgroundColor: "#f1f5f9", padding: "4px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
          <button type="button" onClick={() => setFilter("all")} style={{ padding: "6px 14px", cursor: "pointer", borderRadius: "6px", border: "none", fontSize: "13px", fontWeight: "600", background: filter === "all" ? "#fff" : "transparent", color: filter === "all" ? "#2563eb" : "#64748b", boxShadow: filter === "all" ? "0 1px 3px rgba(0,0,0,0.1)" : "none" }}>All</button>
          <button type="button" onClick={() => setFilter("active")} style={{ padding: "6px 14px", cursor: "pointer", borderRadius: "6px", border: "none", fontSize: "13px", fontWeight: "600", background: filter === "active" ? "#fff" : "transparent", color: filter === "active" ? "#2563eb" : "#64748b", boxShadow: filter === "active" ? "0 1px 3px rgba(0,0,0,0.1)" : "none" }}>Active</button>
          <button type="button" onClick={() => setFilter("completed")} style={{ padding: "6px 14px", cursor: "pointer", borderRadius: "6px", border: "none", fontSize: "13px", fontWeight: "600", background: filter === "completed" ? "#fff" : "transparent", color: filter === "completed" ? "#2563eb" : "#64748b", boxShadow: filter === "completed" ? "0 1px 3px rgba(0,0,0,0.1)" : "none" }}>Completed</button>
        </div>

        {completedCount > 0 && (
          <button type="button" onClick={clearCompletedTasks} style={{ padding: "8px 14px", cursor: "pointer", borderRadius: "6px", border: "1px solid #fee2e2", backgroundColor: "#fef2f2", color: "#dc2626", fontWeight: "600", fontSize: "13px" }}>🧹 Clear Finished</button>
        )}
      </div>

      {/* Task Rows Container */}
      {filteredTasks.length === 0 ? (
        <div style={{ textAlign: "center", padding: "32px 16px", color: "#94a3b8", border: "2px dashed #cbd5e1", borderRadius: "8px", fontSize: "14px", backgroundColor: "#f8fafc" }}>
          📅 No tasks found matching current filters/search.
        </div>
      ) : (
        <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "10px" }}>
          {filteredTasks.map((task) => {
            const overdue = isOverdue(task.dueDate, task.completed);
            return (
              <li key={task.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px", borderRadius: "8px", border: overdue ? "1px solid #fca5a5" : "1px solid #e2e8f0", backgroundColor: overdue ? "#fff5f5" : "#ffffff", boxShadow: "0 1px 2px rgba(0,0,0,0.05)", gap: "12px" }}>
                
                {editingId === task.id ? (
                  /* 📝 INLINE EDIT MODE - FIXED INPUT COLORS */
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px", flex: 1 }}>
                    <input type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} style={{ padding: "8px", borderRadius: "4px", border: "1px solid #cbd5e1", fontSize: "14px", backgroundColor: "#ffffff", color: "#1e293b" }} />
                    <input type="text" value={editDescription} onChange={(e) => setEditDescription(e.target.value)} style={{ padding: "8px", borderRadius: "4px", border: "1px solid #cbd5e1", fontSize: "14px", backgroundColor: "#ffffff", color: "#1e293b" }} />
                    <input type="date" value={editDueDate} onChange={(e) => setEditDueDate(e.target.value)} style={{ padding: "8px", borderRadius: "4px", border: "1px solid #cbd5e1", fontSize: "14px", backgroundColor: "#ffffff", color: "#1e293b" }} />
                    <div style={{ display: "flex", gap: "8px", marginTop: "2px" }}>
                      <button type="button" onClick={() => saveEdit(task.id)} style={{ padding: "6px 12px", backgroundColor: "#16a34a", color: "white", border: "none", cursor: "pointer", borderRadius: "4px", fontSize: "12px", fontWeight: "600" }}>Save</button>
                      <button type="button" onClick={() => setEditingId(null)} style={{ padding: "6px 12px", backgroundColor: "#64748b", color: "white", border: "none", cursor: "pointer", borderRadius: "4px", fontSize: "12px", fontWeight: "600" }}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  /* 👁️ NORMAL TASK ROW VIEW */
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", flex: 1 }}>
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleTask(task.id, task.completed)}
                      style={{ width: "16px", height: "16px", cursor: "pointer", accentColor: "#2563eb" }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: "600", fontSize: "15px", color: task.completed ? "#94a3b8" : "#1e293b", textDecoration: task.completed ? "line-through" : "none" }}>{task.title}</div>
                      {task.description && <div style={{ fontSize: "13px", color: "#64748b", marginTop: "2px" }}>{task.description}</div>}
                      
                      {task.dueDate && (
                        <div style={{ 
                          fontSize: "11px", 
                          color: overdue ? "#dc2626" : "#94a3b8", 
                          marginTop: "4px", 
                          display: "inline-block", 
                          backgroundColor: overdue ? "#fee2e2" : "#f1f5f9", 
                          padding: "2px 8px", 
                          borderRadius: "4px",
                          fontWeight: overdue ? "600" : "normal"
                        }}>
                          📅 {overdue ? `Overdue: ${task.dueDate} ⚠️` : task.dueDate}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* BUTTONS GROUP */}
                {editingId !== task.id && (
                  <div style={{ display: "flex", gap: "4px" }}>
                    <button type="button" onClick={() => startEdit(task)} style={{ padding: "6px 10px", color: "#2563eb", border: "none", background: "none", cursor: "pointer", fontSize: "13px", fontWeight: "600", borderRadius: "4px" }}>Edit</button>
                    <button type="button" onClick={() => deleteTask(task.id)} style={{ padding: "6px 10px", color: "#dc2626", border: "none", background: "none", cursor: "pointer", fontSize: "13px", fontWeight: "600", borderRadius: "4px" }}>Delete</button>
                  </div>
                )}

              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default App;