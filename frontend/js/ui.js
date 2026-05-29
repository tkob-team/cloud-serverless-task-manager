(function () {
  if (window.auth && !window.auth.requireAuth()) {
    return;
  }

  const form = document.getElementById("taskForm");
  const list = document.getElementById("taskList");
  const status = document.getElementById("statusMessage");
  const logoutButton = document.getElementById("logoutButton");

  function renderTasks(tasks) {
    list.innerHTML = "";

    if (!tasks.length) {
      const item = document.createElement("li");
      item.className = "task-item";
      item.textContent = "No tasks yet.";
      list.append(item);
      return;
    }

    for (const task of tasks) {
      const item = document.createElement("li");
      item.className = "task-item";
      item.innerHTML = `
        <div>
          <div class="task-title"></div>
          <div class="task-meta"></div>
        </div>
        <span></span>
        <button class="danger" type="button">Delete</button>
      `;
      item.querySelector(".task-title").textContent = task.title;
      item.querySelector(".task-meta").textContent = `${task.priority} - due ${task.dueDate}`;
      item.querySelector("span").textContent = task.status;
      item.querySelector("button").addEventListener("click", async () => {
        await window.taskActions.remove(task.taskId);
        renderTasks(window.taskState.tasks);
      });
      list.append(item);
    }
  }

  async function boot() {
    try {
      status.textContent = "Loading tasks...";
      const tasks = await window.taskActions.load();
      renderTasks(tasks);
      status.textContent = "";
    } catch (error) {
      status.textContent = error.message;
    }
  }

  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const task = {
        title: formData.get("title"),
        description: "",
        priority: formData.get("priority"),
        dueDate: formData.get("dueDate"),
        status: "pending",
      };

      try {
        await window.taskActions.create(task);
        renderTasks(window.taskState.tasks);
        form.reset();
      } catch (error) {
        status.textContent = error.message;
      }
    });
  }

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

  boot();
})();
