(function () {
  const AUTH_FALLBACK_KEYS = [
    "csc11006.auth.idToken",
    "csc11006.auth.accessToken",
    "csc11006.auth.refreshToken",
    "csc11006.auth.expiresAt",
    "csc11006.auth.email",
  ];

  function getIdToken() {
    return window.auth?.getIdToken?.() || sessionStorage.getItem("csc11006.auth.idToken");
  }

  function handleUnauthorized() {
    if (window.auth?.logout) {
      window.auth.logout();
      return;
    }

    AUTH_FALLBACK_KEYS.forEach((key) => sessionStorage.removeItem(key));
    window.location.href = "./login.html";
  }

  function parseErrorMessage(body, fallbackMessage) {
    return body?.error?.message || body?.message || body?.Message || fallbackMessage;
  }

  async function parseResponseBody(response) {
    const raw = await response.text();
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw);
    } catch (_error) {
      return { message: raw };
    }
  }

  async function request(path, options = {}) {
    const token = getIdToken();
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
      handleUnauthorized();
      return null;
    }

    const body = await parseResponseBody(response);

    if (!response.ok) {
      throw new Error(parseErrorMessage(body, "Request failed"));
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
