(function () {
  const ALLOWED_PRIORITIES = new Set(["low", "medium", "high"]);
  const ALLOWED_STATUSES = new Set(["pending", "done"]);

  function ensureApiReady() {
    if (!window.taskApi) {
      throw new Error("Task API is not ready.");
    }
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

  function normalizeTask(task) {
    if (!task || typeof task !== "object") {
      return null;
    }

    return {
      taskId: String(task.taskId || ""),
      userId: String(task.userId || ""),
      title: String(task.title || "").trim(),
      description: String(task.description || "").trim(),
      priority: normalizePriority(task.priority),
      dueDate: normalizeDueDate(task.dueDate),
      status: normalizeStatus(task.status),
      createdAt: String(task.createdAt || ""),
      updatedAt: task.updatedAt ? String(task.updatedAt) : undefined,
    };
  }

  function normalizeTaskPayload(payload) {
    const title = String(payload?.title || "").trim();
    if (!title) {
      throw new Error("Title is required.");
    }

    const dueDate = normalizeDueDate(payload?.dueDate);
    if (!dueDate) {
      throw new Error("Due date is required.");
    }

    return {
      title,
      description: String(payload?.description || "").trim(),
      priority: normalizePriority(payload?.priority),
      dueDate,
      status: normalizeStatus(payload?.status),
    };
  }

  function syncState(tasks) {
    window.taskState.tasks = Array.isArray(tasks) ? tasks.slice() : [];
    return window.taskState.tasks;
  }

  function sortTasks(tasks) {
    return tasks.slice().sort((a, b) => {
      const left = String(a.createdAt || "");
      const right = String(b.createdAt || "");
      return right.localeCompare(left);
    });
  }

  function extractTaskList(response) {
    if (Array.isArray(response)) {
      return response;
    }

    if (Array.isArray(response?.tasks)) {
      return response.tasks;
    }

    return [];
  }

  function extractTask(response) {
    if (response?.task && typeof response.task === "object") {
      return response.task;
    }

    if (response && typeof response === "object") {
      return response;
    }

    return null;
  }

  async function listTasks() {
    ensureApiReady();
    const response = await window.taskApi.listTasks();
    const tasks = extractTaskList(response)
      .map(normalizeTask)
      .filter((task) => task && task.taskId && task.title);

    return syncState(sortTasks(tasks));
  }

  async function createTask(payload) {
    ensureApiReady();
    const normalizedPayload = normalizeTaskPayload(payload);
    const response = await window.taskApi.createTask(normalizedPayload);
    const createdTask = normalizeTask(extractTask(response));

    if (!createdTask || !createdTask.taskId) {
      throw new Error("Create task response is invalid.");
    }

    const next = [createdTask, ...window.taskState.tasks.filter((task) => task.taskId !== createdTask.taskId)];
    syncState(sortTasks(next));
    return createdTask;
  }

  async function updateTask(taskId, payload) {
    ensureApiReady();
    const targetId = String(taskId || "").trim();
    if (!targetId) {
      throw new Error("Task ID is required.");
    }

    const normalizedPayload = normalizeTaskPayload(payload);
    const response = await window.taskApi.updateTask(targetId, normalizedPayload);
    const updatedTask = normalizeTask(extractTask(response));

    if (!updatedTask || !updatedTask.taskId) {
      throw new Error("Update task response is invalid.");
    }

    const next = window.taskState.tasks.map((task) => (task.taskId === targetId ? updatedTask : task));
    syncState(sortTasks(next));
    return updatedTask;
  }

  async function deleteTask(taskId) {
    ensureApiReady();
    const targetId = String(taskId || "").trim();
    if (!targetId) {
      throw new Error("Task ID is required.");
    }

    await window.taskApi.deleteTask(targetId);
    const next = window.taskState.tasks.filter((task) => task.taskId !== targetId);
    syncState(next);
    return true;
  }

  async function toggleStatus(taskId) {
    const targetId = String(taskId || "").trim();
    if (!targetId) {
      throw new Error("Task ID is required.");
    }

    let current = window.taskState.tasks.find((task) => task.taskId === targetId);

    if (!current) {
      await listTasks();
      current = window.taskState.tasks.find((task) => task.taskId === targetId);
    }

    if (!current) {
      throw new Error("Task not found.");
    }

    const nextStatus = current.status === "done" ? "pending" : "done";

    return updateTask(targetId, {
      title: current.title,
      description: current.description,
      priority: current.priority,
      dueDate: current.dueDate,
      status: nextStatus,
    });
  }

  window.taskState = window.taskState || {
    tasks: [],
  };

  window.taskService = {
    listTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleStatus,
  };

  window.taskActions = {
    listTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleStatus,
  };
})();
