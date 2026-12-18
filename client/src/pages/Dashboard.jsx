import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import "./Dashboard.css";

const emptyForm = {
  title: "",
  description: "",
  category: "Personal",
  priority: "Medium",
  dueDate: "",
  status: "To Do",
};

const statusFromApi = {
  todo: "To Do",
  "in-progress": "In Progress",
  done: "Completed",
};

const statusToApi = {
  "To Do": "todo",
  "In Progress": "in-progress",
  Completed: "done",
};

function fromApiTask(task) {
  return {
    id: task._id,
    title: task.title || "",
    description: task.description || "",
    category: task.category || "Personal",
    priority: task.priority
      ? task.priority[0].toUpperCase() + task.priority.slice(1)
      : "Medium",
    status: statusFromApi[task.status] || "To Do",
    dueDate: task.deadline ? task.deadline.slice(0, 10) : "",
  };
}

function toApiTask(task) {
  return {
    title: task.title,
    description: task.description,
    category: task.category,
    priority: task.priority.toLowerCase(),
    status: statusToApi[task.status],
    deadline: task.dueDate || null,
  };
}

export default function Dashboard() {
  const { user, logout } = useAuth();

  const notificationKey =
    `planpilot-notifications-${user?._id || user?.email || "user"}`;

  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    () => localStorage.getItem(notificationKey) !== "false",
  );

  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [savingTask, setSavingTask] = useState(false);
  const [taskError, setTaskError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortBy, setSortBy] = useState("dueDate");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [aiMessage, setAiMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadTasks() {
      try {
        const { data } = await api.get("/tasks");
        if (isMounted) setTasks(data.map(fromApiTask));
      } catch (error) {
        if (isMounted) {
          setTaskError(
            error.response?.data?.message || "Could not load your tasks.",
          );
        }
      } finally {
        if (isMounted) setLoadingTasks(false);
      }
    }

    loadTasks();

    return () => {
      isMounted = false;
    };
  }, []);

  const completedCount = tasks.filter(
    (task) => task.status === "Completed",
  ).length;

  const inProgressCount = tasks.filter(
    (task) => task.status === "In Progress",
  ).length;

  const progress = tasks.length
    ? Math.round((completedCount / tasks.length) * 100)
    : 0;

  const categories = [
    ...new Set(tasks.map((task) => task.category).filter(Boolean)),
  ];

  const visibleTasks = useMemo(() => {
    const searchText = search.toLowerCase();

    return tasks
      .filter((task) => {
        const matchesSearch =
          task.title.toLowerCase().includes(searchText) ||
          task.description.toLowerCase().includes(searchText);
        const matchesStatus =
          statusFilter === "All" || task.status === statusFilter;
        const matchesPriority =
          priorityFilter === "All" || task.priority === priorityFilter;
        const matchesCategory =
          categoryFilter === "All" || task.category === categoryFilter;

        return (
          matchesSearch &&
          matchesStatus &&
          matchesPriority &&
          matchesCategory
        );
      })
      .sort((a, b) => {
        if (sortBy === "priority") {
          const rank = { High: 1, Medium: 2, Low: 3 };
          return rank[a.priority] - rank[b.priority];
        }

        if (sortBy === "title") {
          return a.title.localeCompare(b.title);
        }

        return (a.dueDate || "9999").localeCompare(b.dueDate || "9999");
      });
  }, [
    tasks,
    search,
    statusFilter,
    priorityFilter,
    categoryFilter,
    sortBy,
  ]);

  function handleNotificationsChange(event) {
    const enabled = event.target.checked;
    setNotificationsEnabled(enabled);
    localStorage.setItem(notificationKey, String(enabled));
  }

  function openNewTask() {
    setEditingId(null);
    setForm(emptyForm);
    setAiMessage("");
    setTaskError("");
    setShowForm(true);
  }

  function openEditTask(task) {
    setEditingId(task.id);
    setForm({
      title: task.title,
      description: task.description,
      category: task.category,
      priority: task.priority,
      dueDate: task.dueDate,
      status: task.status,
    });
    setAiMessage("");
    setTaskError("");
    setShowForm(true);
  }

  async function handleSave(event) {
    event.preventDefault();
    setTaskError("");
    setSavingTask(true);

    try {
      const taskData = toApiTask(form);

      if (editingId) {
        const { data } = await api.put(`/tasks/${editingId}`, taskData);
        const updatedTask = fromApiTask(data);

        setTasks((current) =>
          current.map((task) =>
            task.id === editingId ? updatedTask : task,
          ),
        );
      } else {
        const { data } = await api.post("/tasks", taskData);
        setTasks((current) => [fromApiTask(data), ...current]);
      }

      setShowForm(false);
      setForm(emptyForm);
    } catch (error) {
      setTaskError(error.response?.data?.message || "Could not save the task.");
    } finally {
      setSavingTask(false);
    }
  }

  async function updateStatus(id, status) {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;

    setTaskError("");

    try {
      const { data } = await api.put(
        `/tasks/${id}`,
        toApiTask({ ...task, status }),
      );
      const updatedTask = fromApiTask(data);

      setTasks((current) =>
        current.map((item) => (item.id === id ? updatedTask : item)),
      );
    } catch (error) {
      setTaskError(
        error.response?.data?.message || "Could not update the task.",
      );
    }
  }

  async function deleteTask(id) {
    if (!window.confirm("Delete this task?")) return;

    setTaskError("");

    try {
      await api.delete(`/tasks/${id}`);
      setTasks((current) => current.filter((task) => task.id !== id));
    } catch (error) {
      setTaskError(
        error.response?.data?.message || "Could not delete the task.",
      );
    }
  }

  function suggestDescription() {
    const title = form.title.trim();

    if (!title) {
      setAiMessage("Add a task title first, then ask for a suggestion.");
      return;
    }

    const taskTitle = title.toLowerCase();
    let steps;

    if (/readme|document|report|write/.test(taskTitle)) {
      steps = [
        "Outline the sections you need.",
        "Write a first draft for each section.",
        "Review the details and fix any gaps.",
      ];
    } else if (/test|check|verify|review/.test(taskTitle)) {
      steps = [
        "Decide what result you expect.",
        "Try the task and note any problems.",
        "Fix the problems and check again.",
      ];
    } else if (/api|backend|server|database|mongo|crud/.test(taskTitle)) {
      steps = [
        "Confirm the data and endpoint you need.",
        "Implement the change and connect it to the app.",
        "Try the main success and error cases.",
      ];
    } else if (/ui|design|profile|dashboard|screen|responsive/.test(taskTitle)) {
      steps = [
        "List the information the screen should show.",
        "Build the layout for desktop and mobile.",
        "Review the screen and adjust spacing or labels.",
      ];
    } else {
      steps = [
        `Decide what “done” means for "${title}".`,
        "Break the work into one or two small actions.",
        "Review the result and mark the task complete.",
      ];
    }

    setForm((current) => ({
      ...current,
      description: steps
        .map((step, index) => `${index + 1}. ${step}`)
        .join("\n"),
    }));

    setAiMessage("Demo AI created steps based on your task title.");
  }

  return (
    <main className="task-app">
      <aside className="sidebar">
        <Link className="dashboard-brand" to="/">
          PlanPilot<span>.</span>
        </Link>

        <p className="sidebar-label">WORKSPACE</p>

        <button
          className={`nav-item ${
            statusFilter === "All" ? "nav-item-active" : ""
          }`}
          onClick={() => setStatusFilter("All")}
        >
          ▦ <span>My tasks</span>
        </button>

        <button
          className={`nav-item ${
            statusFilter === "Completed" ? "nav-item-active" : ""
          }`}
          onClick={() => setStatusFilter("Completed")}
        >
          ✓ <span>Completed</span>
        </button>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-date">
              {new Date().toLocaleDateString(undefined, {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </p>
            <h1>Your tasks</h1>
          </div>

          <div className="dashboard-actions">
            <button className="add-task-button" onClick={openNewTask}>
              <span>＋</span> Add task
            </button>

            <div className="profile-menu">
              <button
                className="profile-trigger"
                type="button"
                aria-label="Open profile menu"
                aria-expanded={profileOpen}
                onClick={() => setProfileOpen(!profileOpen)}
              >
                {user?.name?.[0]?.toUpperCase() || "U"}
              </button>

              {profileOpen && (
                <div className="profile-panel">
                  <h2>{user?.name || "Your account"}</h2>
                  <p>{user?.email || "No email available"}</p>
                  <p>Phone: {user?.phone || "Not added"}</p>

                  <label className="profile-notification">
                    <span>Notifications</span>
                    <input
                      type="checkbox"
                      checked={notificationsEnabled}
                      onChange={handleNotificationsChange}
                    />
                  </label>

                  <div className="profile-permission">
                    <strong>Permissions</strong>
                    <span>Standard user — can manage own tasks</span>
                  </div>

                  <button
                    className="profile-logout"
                    type="button"
                    onClick={logout}
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {taskError && (
          <p className="task-error" role="alert">
            {taskError}
          </p>
        )}

        <section className="stats-grid" aria-label="Task statistics">
          <article className="stat-card">
            <span className="stat-label">All tasks</span>
            <strong>{tasks.length}</strong>
            <span className="stat-note">in your workspace</span>
          </article>

          <article className="stat-card">
            <span className="stat-label">In progress</span>
            <strong>{inProgressCount}</strong>
            <span className="stat-note">keep the momentum</span>
          </article>

          <article className="stat-card">
            <span className="stat-label">Completed</span>
            <strong>{completedCount}</strong>
            <span className="stat-note">nice work</span>
          </article>

          <article className="stat-card progress-stat">
            <span className="stat-label">Overall progress</span>
            <strong>
              {progress}
              <small>%</small>
            </strong>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
          </article>
        </section>

        <section className="task-section">
          <div className="task-section-heading">
            <div>
              <h2>Task list</h2>
              <p>Keep track of what needs your attention.</p>
            </div>
          </div>

          <div className="task-controls">
            <input
              className="search-input"
              type="search"
              placeholder="Search tasks..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search tasks"
            />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter by status"
            >
              <option>All</option>
              <option>To Do</option>
              <option>In Progress</option>
              <option>Completed</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(event) => setPriorityFilter(event.target.value)}
              aria-label="Filter by priority"
            >
              <option>All</option>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              aria-label="Filter by category"
            >
              <option>All</option>
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              aria-label="Sort tasks"
            >
              <option value="dueDate">Due date</option>
              <option value="priority">Priority</option>
              <option value="title">Title</option>
            </select>
          </div>

          {loadingTasks ? (
            <p>Loading tasks...</p>
          ) : visibleTasks.length === 0 ? (
            <div className="task-empty">
              <div className="empty-symbol">✓</div>
              <h3>{tasks.length ? "No matching tasks" : "A fresh start"}</h3>
              <p>
                {tasks.length
                  ? "Try changing your search or filters."
                  : "Add your first task and break your day into manageable steps."}
              </p>

              {tasks.length === 0 && (
                <button className="add-task-button" onClick={openNewTask}>
                  ＋ Add your first task
                </button>
              )}
            </div>
          ) : (
            <div className="task-list">
              {visibleTasks.map((task) => (
                <article className="task-card" key={task.id}>
                  <button
                    className={`task-check ${
                      task.status === "Completed" ? "checked" : ""
                    }`}
                    aria-label={`Mark ${task.title} ${
                      task.status === "Completed"
                        ? "not completed"
                        : "completed"
                    }`}
                    onClick={() =>
                      updateStatus(
                        task.id,
                        task.status === "Completed" ? "To Do" : "Completed",
                      )
                    }
                  >
                    {task.status === "Completed" ? "✓" : ""}
                  </button>

                  <div className="task-info">
                    <h3
                      className={
                        task.status === "Completed" ? "task-done" : ""
                      }
                    >
                      {task.title}
                    </h3>

                    {task.description && <p>{task.description}</p>}

                    <div className="task-tags">
                      <span className="category-tag">{task.category}</span>
                      <span
                        className={`priority-tag priority-${task.priority.toLowerCase()}`}
                      >
                        {task.priority} priority
                      </span>
                      {task.dueDate && (
                        <span className="due-tag">Due {task.dueDate}</span>
                      )}
                    </div>
                  </div>

                  <div className="task-actions">
                    <select
                      value={task.status}
                      onChange={(event) =>
                        updateStatus(task.id, event.target.value)
                      }
                      aria-label={`Status for ${task.title}`}
                    >
                      <option>To Do</option>
                      <option>In Progress</option>
                      <option>Completed</option>
                    </select>

                    <button onClick={() => openEditTask(task)}>Edit</button>
                    <button onClick={() => deleteTask(task.id)}>Delete</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <p className="storage-note">Your tasks are saved to your account.</p>
      </section>

      {showForm && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowForm(false);
          }}
        >
          <section
            className="task-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-form-title"
          >
            <div className="modal-heading">
              <div>
                <p className="eyebrow">TASK DETAILS</p>
                <h2 id="task-form-title">
                  {editingId ? "Edit task" : "Create a task"}
                </h2>
              </div>

              <button
                className="close-button"
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSave} className="task-form">
              <label>
                Task name
                <input
                  value={form.title}
                  onChange={(event) =>
                    setForm({ ...form, title: event.target.value })
                  }
                  placeholder="For example, prepare project notes"
                  required
                />
              </label>

              <label>
                Description
                <textarea
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  placeholder="Add a few details or steps..."
                  rows="4"
                />
              </label>

              <button
                className="ai-button"
                type="button"
                onClick={suggestDescription}
              >
                ✦ Suggest task steps <span>Demo AI</span>
              </button>

              {aiMessage && <p className="ai-message">{aiMessage}</p>}

              <div className="form-row">
                <label>
                  Category
                  <select
                    value={form.category}
                    onChange={(event) =>
                      setForm({ ...form, category: event.target.value })
                    }
                  >
                    <option>Personal</option>
                    <option>Work</option>
                    <option>Study</option>
                    <option>Health</option>
                  </select>
                </label>

                <label>
                  Priority
                  <select
                    value={form.priority}
                    onChange={(event) =>
                      setForm({ ...form, priority: event.target.value })
                    }
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </label>
              </div>

              <div className="form-row">
                <label>
                  Due date
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(event) =>
                      setForm({ ...form, dueDate: event.target.value })
                    }
                  />
                </label>

                <label>
                  Status
                  <select
                    value={form.status}
                    onChange={(event) =>
                      setForm({ ...form, status: event.target.value })
                    }
                  >
                    <option>To Do</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                  </select>
                </label>
              </div>

              {taskError && (
                <p className="task-error" role="alert">
                  {taskError}
                </p>
              )}

              <div className="modal-actions">
                <button
                  className="cancel-button"
                  type="button"
                  onClick={() => setShowForm(false)}
                  disabled={savingTask}
                >
                  Cancel
                </button>

                <button
                  className="add-task-button"
                  type="submit"
                  disabled={savingTask}
                >
                  {savingTask
                    ? "Saving..."
                    : editingId
                      ? "Save changes"
                      : "Create task"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}