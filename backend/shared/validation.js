const PRIORITIES = new Set(["low", "medium", "high"]);
const STATUSES = new Set(["pending", "done"]);
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function validateTaskInput(input, { partial = false } = {}) {
  const errors = [];

  if (!partial || Object.prototype.hasOwnProperty.call(input, "title")) {
    if (typeof input.title !== "string" || input.title.trim().length === 0) {
      errors.push("title is required");
    }
  }

  if (!partial || Object.prototype.hasOwnProperty.call(input, "priority")) {
    if (!PRIORITIES.has(input.priority)) {
      errors.push("priority must be low, medium, or high");
    }
  }

  if (!partial || Object.prototype.hasOwnProperty.call(input, "dueDate")) {
    if (typeof input.dueDate !== "string" || !DATE_PATTERN.test(input.dueDate)) {
      errors.push("dueDate must use YYYY-MM-DD format");
    }
  }

  if (!partial || Object.prototype.hasOwnProperty.call(input, "status")) {
    if (!STATUSES.has(input.status)) {
      errors.push("status must be pending or done");
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

module.exports = {
  validateTaskInput,
};
