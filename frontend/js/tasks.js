(function () {
  window.taskState = {
    tasks: [],
  };

  window.taskActions = {
    async load() {
      const response = await window.taskApi.listTasks();
      window.taskState.tasks = response?.tasks || [];
      return window.taskState.tasks;
    },

    async create(task) {
      const created = await window.taskApi.createTask(task);
      if (created) {
        window.taskState.tasks.unshift(created);
      }
      return created;
    },

    async remove(taskId) {
      await window.taskApi.deleteTask(taskId);
      window.taskState.tasks = window.taskState.tasks.filter((task) => task.taskId !== taskId);
    },
  };
})();
