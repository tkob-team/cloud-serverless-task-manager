(function () {
  async function request(path, options = {}) {
    const token = window.auth?.getIdToken?.() || sessionStorage.getItem("csc11006.auth.idToken");
    const headers = {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${window.APP_CONFIG.API_BASE_URL}${path}`, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      window.location.href = "./login.html";
      return null;
    }

    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(body.message || "Request failed");
    }

    return body;
  }

  window.taskApi = {
    request,
    listTasks: () => request("/tasks"),
    createTask: (task) =>
      request("/tasks", {
        method: "POST",
        body: JSON.stringify(task),
      }),
    updateTask: (taskId, changes) =>
      request(`/tasks/${taskId}`, {
        method: "PUT",
        body: JSON.stringify(changes),
      }),
    deleteTask: (taskId) =>
      request(`/tasks/${taskId}`, {
        method: "DELETE",
      }),
  };
})();
