(function () {
  if (window.auth && !window.auth.requireAuth()) {
    return;
  }

  const form = document.getElementById("taskForm");
  const list = document.getElementById("taskList");
  const status = document.getElementById("statusMessage");
  const toastRegion = document.getElementById("toastRegion");
  const emptyState = document.getElementById("emptyState");
  const logoutButton = document.getElementById("logoutButton");
  const submitTaskButton = document.getElementById("submitTaskButton");
  const cancelEditButton = document.getElementById("cancelEditButton");
  const filterPriority = document.getElementById("filterPriority");
  const filterDueDate = document.getElementById("filterDueDate");
  const clearFiltersButton = document.getElementById("clearFiltersButton");

  const state = {
    tasks: [],
    editingTaskId: null,
    filters: {
      priority: "all",
      dueDate: "",
    },
  };
  let toastTimerId = null;

  function showToast(message, type) {
    if (!toastRegion || !message) {
      return;
    }

    if (toastTimerId) {
      clearTimeout(toastTimerId);
      toastTimerId = null;
    }

    toastRegion.innerHTML = "";

    const toast = document.createElement("div");
    toast.className = "toast";
    if (type === "success") {
      toast.classList.add("toast-success");
    } else if (type === "error") {
      toast.classList.add("toast-error");
    }

    toast.textContent = message;
    toastRegion.append(toast);

    toastTimerId = setTimeout(() => {
      toast.remove();
      toastTimerId = null;
    }, 3500);
  }

  function setStatus(message, type) {
    if (!status) {
      return;
    }

    status.classList.remove("status-error", "status-success");

    if (type === "error") {
      status.textContent = "";
      showToast(message, "error");
    } else if (type === "success") {
      status.textContent = "";
      showToast(message, "success");
    } else {
      status.textContent = message || "";
    }
  }

  function getFormPayload() {
    const formData = new FormData(form);
    return {
      title: String(formData.get("title") || "").trim(),
      description: String(formData.get("description") || "").trim(),
      priority: String(formData.get("priority") || "medium"),
      dueDate: String(formData.get("dueDate") || ""),
      status: String(formData.get("status") || "pending"),
    };
  }

  function resetForm() {
    form.reset();
    state.editingTaskId = null;
    submitTaskButton.textContent = "Create task";
    cancelEditButton.hidden = true;
    const statusInput = document.getElementById("statusInput");
    if (statusInput) {
      statusInput.value = "pending";
    }
  }

  function enterEditMode(task) {
    state.editingTaskId = task.taskId;
    form.title.value = task.title;
    form.description.value = task.description;
    form.priority.value = task.priority;
    form.dueDate.value = task.dueDate;
    form.status.value = task.status;
    submitTaskButton.textContent = "Update task";
    cancelEditButton.hidden = false;
    form.title.focus();
  }

  function applyFilters(tasks) {
    return tasks.filter((task) => {
      if (state.filters.priority !== "all" && task.priority !== state.filters.priority) {
        return false;
      }

      if (state.filters.dueDate && task.dueDate !== state.filters.dueDate) {
        return false;
      }

      return true;
    });
  }

  function renderTasks() {
    list.innerHTML = "";
    const filtered = applyFilters(state.tasks);

    if (!filtered.length) {
      emptyState.hidden = false;
      return;
    }

    emptyState.hidden = true;

    for (const task of filtered) {
      const item = document.createElement("li");
      item.className = "task-item";
      item.innerHTML = `
        <div class="task-main">
          <div class="task-title"></div>
          <p class="task-description"></p>
          <div class="task-meta"></div>
        </div>
        <div class="task-side">
          <div class="task-status"></div>
          <div class="task-actions">
            <button class="secondary" type="button" data-action="toggle"></button>
            <button class="secondary" type="button" data-action="edit">Edit</button>
            <button class="danger" type="button" data-action="delete">Delete</button>
          </div>
        </div>
      `;

      item.querySelector(".task-title").textContent = task.title;
      item.querySelector(".task-description").textContent = task.description || "No description.";
      item.querySelector(".task-meta").textContent = `Priority: ${task.priority} | Due: ${task.dueDate}`;

      const statusBadge = item.querySelector(".task-status");
      statusBadge.textContent = task.status;
      statusBadge.classList.add("status-pill", task.status === "done" ? "pill-done" : "pill-pending");

      const toggleButton = item.querySelector('[data-action="toggle"]');
      toggleButton.textContent = task.status === "done" ? "Mark pending" : "Mark done";
      toggleButton.addEventListener("click", async () => {
        try {
          await window.taskService.toggleStatus(task.taskId);
          await loadTasks();
          setStatus("Task status updated.", "success");
        } catch (error) {
          setStatus(error.message || "Unable to update task status.", "error");
        }
      });

      item.querySelector('[data-action="edit"]').addEventListener("click", () => {
        enterEditMode(task);
        setStatus("Editing task.", "success");
      });

      item.querySelector('[data-action="delete"]').addEventListener("click", async () => {
        try {
          await window.taskService.deleteTask(task.taskId);
          if (state.editingTaskId === task.taskId) {
            resetForm();
          }
          await loadTasks();
          setStatus("Task deleted.", "success");
        } catch (error) {
          setStatus(error.message || "Unable to delete task.", "error");
        }
      });

      list.append(item);
    }
  }

  async function loadTasks() {
    state.tasks = await window.taskService.listTasks();
    if (window.taskState) {
      window.taskState.tasks = state.tasks.slice();
    }
    renderTasks();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const payload = getFormPayload();

    try {
      if (state.editingTaskId) {
        await window.taskService.updateTask(state.editingTaskId, payload);
        setStatus("Task updated.", "success");
      } else {
        await window.taskService.createTask(payload);
        setStatus("Task created.", "success");
      }

      resetForm();
      await loadTasks();
    } catch (error) {
      setStatus(error.message || "Unable to save task.", "error");
    }
  }

  function bindFilters() {
    filterPriority.addEventListener("change", () => {
      state.filters.priority = filterPriority.value;
      renderTasks();
    });

    filterDueDate.addEventListener("change", () => {
      state.filters.dueDate = filterDueDate.value;
      renderTasks();
    });

    clearFiltersButton.addEventListener("click", () => {
      state.filters.priority = "all";
      state.filters.dueDate = "";
      filterPriority.value = "all";
      filterDueDate.value = "";
      renderTasks();
      setStatus("Filters cleared.", "success");
    });
  }

  function bindEvents() {
    form.addEventListener("submit", handleSubmit);

    cancelEditButton.addEventListener("click", () => {
      resetForm();
      setStatus("Edit canceled.", "success");
    });

    if (logoutButton) {
      logoutButton.addEventListener("click", () => {
        if (window.auth) {
          window.auth.logout();
          return;
        }
        sessionStorage.removeItem("csc11006.auth.idToken");
        window.location.href = "./login.html";
      });
    }

    bindFilters();
  }

  async function boot() {
    if (!form || !list || !emptyState || !status || !submitTaskButton || !cancelEditButton || !filterPriority || !filterDueDate || !clearFiltersButton) {
      return;
    }

    bindEvents();
    resetForm();

    try {
      setStatus("Loading tasks...");
      await loadTasks();
      setStatus("");
    } catch (error) {
      setStatus(error.message || "Unable to load tasks.", "error");
    }
  }

  boot();
})();
