import mongoose from "mongoose";
import Task from "../models/Task.js";

export function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

export async function listTasks({ search = "", status = "" } = {}) {
  const filter = {};
  if (status === "completed") filter.completed = true;
  if (status === "pending") filter.completed = false;
  if (search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { title: { $regex: escaped, $options: "i" } },
      { description: { $regex: escaped, $options: "i" } }
    ];
  }
  return Task.find(filter).sort({ createdAt: -1 });
}

export const findTaskById = id => Task.findById(id);
export const createTask = data => Task.create(data);

export async function updateTask(id, data) {
  return Task.findByIdAndUpdate(id, data, {
    new: true, runValidators: true
  });
}

export async function toggleTask(id) {
  const task = await Task.findById(id);
  if (!task) return null;
  task.completed = !task.completed;
  return task.save();
}

export const removeTask = id => Task.findByIdAndDelete(id);
