(function () {
  const STORAGE_KEY = "csc11006.mock.tasks.v1";
  const ALLOWED_PRIORITIES = new Set(["low", "medium", "high"]);
  const ALLOWED_STATUSES = new Set(["pending", "done"]);

  function getSessionEmail() {
    return sessionStorage.getItem("csc11006.auth.email") || "local-user@example.com";
  }

  function nowIso() {
    return new Date().toISOString();
  }

  function generateTaskId() {
    const randomPart = Math.random().toString(36).slice(2, 8);
    return `task-${Date.now()}-${randomPart}`;
  }

  function normalizePriority(value) {
    const parsed = String(value || "medium").toLowerCase();
    return ALLOWED_PRIORITIES.has(parsed) ? parsed : "medium";
  }

  function normalizeStatus(value) {
    const parsed = String(value || "pending").toLowerCase();
    return ALLOWED_STATUSES.has(parsed) ? parsed : "pending";
  }

  function normalizeDueDate(value) {
    const raw = String(value || "").trim();
    if (!raw) {
      return "";
    }

    return raw.slice(0, 10);
  }

  function cleanTask(task) {
    if (!task || typeof task !== "object") {
      return null;
    }

    return {
      taskId: String(task.taskId || ""),
      userId: String(task.userId || getSessionEmail()),
      title: String(task.title || "").trim(),
      description: String(task.description || "").trim(),
      priority: normalizePriority(task.priority),
      dueDate: normalizeDueDate(task.dueDate),
      status: normalizeStatus(task.status),
      createdAt: String(task.createdAt || nowIso()),
    };
  }

  function readTasks() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return [];
      }

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }

      return parsed.map(cleanTask).filter((task) => task && task.taskId && task.title);
    } catch (_error) {
      return [];
    }
  }

  function writeTasks(tasks) {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function clone(task) {
    return JSON.parse(JSON.stringify(task));
  }

  async function listTasks() {
    const userId = getSessionEmail();
    const tasks = readTasks().filter((task) => task.userId === userId);
    tasks.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    return tasks.map(clone);
  }

  async function createTask(payload) {
    const title = String(payload?.title || "").trim();
    if (!title) {
      throw new Error("Title is required.");
    }

    const dueDate = normalizeDueDate(payload?.dueDate);
    if (!dueDate) {
      throw new Error("Due date is required.");
    }

    const task = {
      taskId: generateTaskId(),
      userId: getSessionEmail(),
      title,
      description: String(payload?.description || "").trim(),
      priority: normalizePriority(payload?.priority),
      dueDate,
      status: normalizeStatus(payload?.status),
      createdAt: nowIso(),
    };

    const tasks = readTasks();
    tasks.unshift(task);
    writeTasks(tasks);
    return clone(task);
  }

  async function updateTask(taskId, payload) {
    const targetId = String(taskId || "").trim();
    if (!targetId) {
      throw new Error("Task ID is required.");
    }

    const tasks = readTasks();
    const index = tasks.findIndex((task) => task.taskId === targetId && task.userId === getSessionEmail());
    if (index === -1) {
      throw new Error("Task not found.");
    }

    const current = tasks[index];
    const updated = {
      ...current,
      title: payload?.title != null ? String(payload.title).trim() : current.title,
      description: payload?.description != null ? String(payload.description).trim() : current.description,
      priority: payload?.priority != null ? normalizePriority(payload.priority) : current.priority,
      dueDate: payload?.dueDate != null ? normalizeDueDate(payload.dueDate) : current.dueDate,
      status: payload?.status != null ? normalizeStatus(payload.status) : current.status,
    };

    if (!updated.title) {
      throw new Error("Title is required.");
    }

    if (!updated.dueDate) {
      throw new Error("Due date is required.");
    }

    tasks[index] = updated;
    writeTasks(tasks);
    return clone(updated);
  }

  async function deleteTask(taskId) {
    const targetId = String(taskId || "").trim();
    if (!targetId) {
      throw new Error("Task ID is required.");
    }

    const userId = getSessionEmail();
    const tasks = readTasks();
    const next = tasks.filter((task) => !(task.taskId === targetId && task.userId === userId));

    if (next.length === tasks.length) {
      throw new Error("Task not found.");
    }

    writeTasks(next);
    return true;
  }

  async function toggleStatus(taskId) {
    const tasks = await listTasks();
    const found = tasks.find((task) => task.taskId === taskId);
    if (!found) {
      throw new Error("Task not found.");
    }

    const nextStatus = found.status === "done" ? "pending" : "done";
    return updateTask(taskId, { status: nextStatus });
  }

  window.taskService = {
    listTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleStatus,
  };

  window.taskState = {
    tasks: [],
  };

  window.taskActions = {
    listTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleStatus,
  };
})();
