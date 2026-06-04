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
    isListLoading: false,
    isFormSubmitting: false,
    activeTaskAction: null,
    filters: {
      priority: "all",
      dueDate: "",
    },
  };
  let toastTimerId = null;

  function clearToast() {
    if (!toastRegion) {
      return;
    }

    if (toastTimerId) {
      clearTimeout(toastTimerId);
      toastTimerId = null;
    }

    toastRegion.innerHTML = "";
  }

  function showToast(message, type, options = {}) {
    if (!toastRegion || !message) {
      return;
    }

    clearToast();

    const toast = document.createElement("div");
    toast.className = "toast";
    if (type === "success") {
      toast.classList.add("toast-success");
    } else if (type === "error") {
      toast.classList.add("toast-error");
    } else if (type === "loading") {
      toast.classList.add("toast-loading");
    }

    toast.textContent = message;
    toastRegion.append(toast);

    if (!options.persistent) {
      toastTimerId = setTimeout(() => {
        toast.remove();
        toastTimerId = null;
      }, 3500);
    }
  }

  function setStatus(message, type) {
    if (!status && !toastRegion) {
      return;
    }

    if (!message) {
      if (status) {
        status.textContent = "";
        status.classList.remove("status-error", "status-success", "status-loading");
      }
      clearToast();
      return;
    }

    if (status) {
      status.classList.remove("status-error", "status-success", "status-loading");
    }

    if (type === "error") {
      if (status) {
        status.textContent = "";
      }
      showToast(message, "error");
    } else if (type === "success") {
      if (status) {
        status.textContent = "";
      }
      showToast(message, "success");
    } else if (type === "loading") {
      if (status) {
        status.textContent = message;
        status.classList.add("status-loading");
      }
      showToast(message, "loading", { persistent: true });
    } else {
      if (status) {
        status.textContent = message;
      }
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

  function formatPriorityDisplay(priority) {
    const value = String(priority || "").trim().toLowerCase();
    if (value === "low") {
      return "Low";
    }
    if (value === "medium") {
      return "Medium";
    }
    if (value === "high") {
      return "High";
    }
    if (!value) {
      return "Medium";
    }

    return value
      .replace(/[_-]+/g, " ")
      .split(" ")
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  function formatDueDateDisplay(dueDate) {
    const value = String(dueDate || "").trim();
    if (!value) {
      return "No due date";
    }

    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) {
      return "No due date";
    }

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const parsed = new Date(Date.UTC(year, month - 1, day));

    if (
      Number.isNaN(parsed.getTime()) ||
      parsed.getUTCFullYear() !== year ||
      parsed.getUTCMonth() + 1 !== month ||
      parsed.getUTCDate() !== day
    ) {
      return "No due date";
    }

    return `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${year}`;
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
    updateBusyUi();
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
    updateBusyUi();
    form.title.focus();
  }

  function updateBusyUi() {
    const formBusy = state.isFormSubmitting;
    const taskActionBusy = Boolean(state.activeTaskAction);
    const listBusy = state.isListLoading;
    const isBusy = formBusy || taskActionBusy || listBusy;

    if (form) {
      form.setAttribute("aria-busy", formBusy ? "true" : "false");
    }
    if (list) {
      list.setAttribute("aria-busy", listBusy || taskActionBusy ? "true" : "false");
    }

    submitTaskButton.disabled = formBusy;
    cancelEditButton.disabled = formBusy;

    if (formBusy) {
      submitTaskButton.textContent = state.editingTaskId ? "Saving..." : "Creating...";
    } else {
      submitTaskButton.textContent = state.editingTaskId ? "Update task" : "Create task";
    }

    const taskButtons = list.querySelectorAll(".task-actions button");
    taskButtons.forEach((button) => {
      if (button.dataset.defaultLabel) {
        button.textContent = button.dataset.defaultLabel;
      }
      button.disabled = isBusy;
    });

    if (state.activeTaskAction) {
      const selector = `[data-task-id="${state.activeTaskAction.taskId}"][data-action="${state.activeTaskAction.action}"]`;
      const activeButton = list.querySelector(selector);
      if (activeButton) {
        if (state.activeTaskAction.action === "delete") {
          activeButton.textContent = "Deleting...";
        } else if (state.activeTaskAction.action === "toggle") {
          activeButton.textContent = "Saving...";
        }
      }
    }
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
            <button class="secondary" type="button" data-action="toggle" data-task-id=""></button>
            <button class="secondary" type="button" data-action="edit" data-task-id="">Edit</button>
            <button class="danger" type="button" data-action="delete" data-task-id="">Delete</button>
          </div>
        </div>
      `;

      item.querySelector(".task-title").textContent = task.title;
      item.querySelector(".task-description").textContent = task.description || "No description.";
      const displayPriority = formatPriorityDisplay(task.priority);
      const displayDueDate = formatDueDateDisplay(task.dueDate);
      item.querySelector(".task-meta").textContent = `Priority: ${displayPriority} | Due: ${displayDueDate}`;

      const statusBadge = item.querySelector(".task-status");
      statusBadge.textContent = task.status;
      statusBadge.classList.add("status-pill", task.status === "done" ? "pill-done" : "pill-pending");

      const toggleButton = item.querySelector('[data-action="toggle"]');
      toggleButton.dataset.taskId = task.taskId;
      toggleButton.textContent = task.status === "done" ? "Mark pending" : "Mark done";
      toggleButton.dataset.defaultLabel = toggleButton.textContent;
      toggleButton.addEventListener("click", async () => {
        if (state.activeTaskAction || state.isFormSubmitting || state.isListLoading) {
          return;
        }
        try {
          state.activeTaskAction = { taskId: task.taskId, action: "toggle" };
          updateBusyUi();
          setStatus("Updating task...", "loading");
          await window.taskService.toggleStatus(task.taskId);
          await loadTasks({ announce: false });
          setStatus("Task status updated.", "success");
        } catch (error) {
          setStatus(error.message || "Unable to update task status.", "error");
        } finally {
          state.activeTaskAction = null;
          updateBusyUi();
        }
      });

      const editButton = item.querySelector('[data-action="edit"]');
      editButton.dataset.taskId = task.taskId;
      editButton.dataset.defaultLabel = "Edit";
      editButton.addEventListener("click", () => {
        if (state.activeTaskAction || state.isFormSubmitting || state.isListLoading) {
          return;
        }
        enterEditMode(task);
        setStatus("Editing task.", "success");
      });

      const deleteButton = item.querySelector('[data-action="delete"]');
      deleteButton.dataset.taskId = task.taskId;
      deleteButton.dataset.defaultLabel = "Delete";
      deleteButton.addEventListener("click", async () => {
        if (state.activeTaskAction || state.isFormSubmitting || state.isListLoading) {
          return;
        }
        try {
          state.activeTaskAction = { taskId: task.taskId, action: "delete" };
          updateBusyUi();
          setStatus("Deleting task...", "loading");
          await window.taskService.deleteTask(task.taskId);
          if (state.editingTaskId === task.taskId) {
            resetForm();
          }
          await loadTasks({ announce: false });
          setStatus("Task deleted.", "success");
        } catch (error) {
          setStatus(error.message || "Unable to delete task.", "error");
        } finally {
          state.activeTaskAction = null;
          updateBusyUi();
        }
      });

      list.append(item);
    }

    updateBusyUi();
  }

  async function loadTasks(options = {}) {
    const announce = options.announce !== false;
    state.isListLoading = true;
    updateBusyUi();
    if (announce) {
      setStatus("Loading tasks...", "loading");
    }

    try {
      state.tasks = await window.taskService.listTasks();
      if (window.taskState) {
        window.taskState.tasks = state.tasks.slice();
      }
      renderTasks();
    } finally {
      state.isListLoading = false;
      updateBusyUi();
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (state.isFormSubmitting || state.activeTaskAction || state.isListLoading) {
      return;
    }
    const payload = getFormPayload();
    state.isFormSubmitting = true;
    updateBusyUi();
    setStatus(state.editingTaskId ? "Updating task..." : "Creating task...", "loading");

    try {
      if (state.editingTaskId) {
        await window.taskService.updateTask(state.editingTaskId, payload);
        setStatus("Task updated.", "success");
      } else {
        await window.taskService.createTask(payload);
        setStatus("Task created.", "success");
      }

      resetForm();
      await loadTasks({ announce: false });
    } catch (error) {
      setStatus(error.message || "Unable to save task.", "error");
    } finally {
      state.isFormSubmitting = false;
      updateBusyUi();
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
      if (state.isListLoading || state.isFormSubmitting || state.activeTaskAction) {
        return;
      }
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
      if (state.isFormSubmitting) {
        return;
      }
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
      await loadTasks();
      setStatus("");
    } catch (error) {
      setStatus(error.message || "Unable to load tasks.", "error");
    }
  }

  boot();
})();
