import * as taskService from "../services/taskService.js";

const allowedFields = ["title", "description", "completed", "priority", "dueDate"];

function pickTaskFields(body) {
  return Object.fromEntries(
    Object.entries(body || {}).filter(([key]) => allowedFields.includes(key))
  );
}

function validateBody(body, partial = false) {
  const errors = [];
  if (!partial || body.title !== undefined) {
    if (typeof body.title !== "string" || !body.title.trim()) {
      errors.push("Title is required and must be a non-empty string.");
    }
  }
  if (body.description !== undefined && typeof body.description !== "string") {
    errors.push("Description must be a string.");
  }
  if (body.completed !== undefined && typeof body.completed !== "boolean") {
    errors.push("Completed must be a boolean.");
  }
  if (body.priority !== undefined && !["low", "medium", "high"].includes(body.priority)) {
    errors.push("Priority must be low, medium, or high.");
  }
  if (body.dueDate !== undefined && body.dueDate !== "" && Number.isNaN(Date.parse(body.dueDate))) {
    errors.push("Due date must be a valid date.");
  }
  return errors;
}

function invalidId(id, res) {
  if (taskService.isValidId(id)) return false;
  res.status(400).json({ success: false, message: "Invalid task ID" });
  return true;
}

export async function getTasks(req, res, next) {
  try {
    const tasks = await taskService.listTasks({
      search: String(req.query.search || ""),
      status: String(req.query.status || "")
    });
    res.json({ success: true, count: tasks.length, data: tasks });
  } catch (error) { next(error); }
}

export async function getTask(req, res, next) {
  try {
    if (invalidId(req.params.id, res)) return;
    const task = await taskService.findTaskById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.json({ success: true, data: task });
  } catch (error) { next(error); }
}

export async function addTask(req, res, next) {
  try {
    const fields = pickTaskFields(req.body);
    const errors = validateBody(fields);
    if (errors.length) return res.status(400).json({ success: false, message: "Validation failed", errors });
    if (fields.dueDate === "") fields.dueDate = null;
    const task = await taskService.createTask(fields);
    res.status(201).json({ success: true, message: "Task created successfully", data: task });
  } catch (error) { next(error); }
}

export async function editTask(req, res, next) {
  try {
    if (invalidId(req.params.id, res)) return;
    const fields = pickTaskFields(req.body);
    const errors = validateBody(fields, true);
    if (errors.length) return res.status(400).json({ success: false, message: "Validation failed", errors });
    if (!Object.keys(fields).length) {
      return res.status(400).json({ success: false, message: "Provide at least one field to update" });
    }
    if (fields.dueDate === "") fields.dueDate = null;
    const task = await taskService.updateTask(req.params.id, fields);
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.json({ success: true, message: "Task updated successfully", data: task });
  } catch (error) { next(error); }
}

export async function changeTaskStatus(req, res, next) {
  try {
    if (invalidId(req.params.id, res)) return;
    const task = await taskService.toggleTask(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.json({ success: true, message: "Task status updated", data: task });
  } catch (error) { next(error); }
}

export async function deleteTask(req, res, next) {
  try {
    if (invalidId(req.params.id, res)) return;
    const task = await taskService.removeTask(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.json({ success: true, message: "Task deleted successfully", data: task });
  } catch (error) { next(error); }
}
