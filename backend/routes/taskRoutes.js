import { Router } from "express";
import {
  getTasks, getTask, addTask, editTask, changeTaskStatus, deleteTask
} from "../controllers/taskController.js";

const router = Router();
router.route("/")
  .get(getTasks)
  .post(addTask);

router.route("/:id")
  .get(getTask)
  .put(editTask)
  .delete(deleteTask);

router.patch("/:id/toggle", changeTaskStatus);

export default router;
