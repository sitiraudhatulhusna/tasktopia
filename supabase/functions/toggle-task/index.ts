// TOGGLE TASK – { taskId }  complete ↔ not complete
import { admin, handle, validateId, getOwned, statusFields, now } from "../_shared/utils.ts";

handle("toggle-task", ["taskId"], async (data, userId) => {
  const taskId = validateId(data.taskId, "task ID");
  const task = await getOwned("tasks", taskId, userId, "Task");
  const completed = !task.completed;

  const { error } = await admin
    .from("tasks")
    .update({ ...statusFields(completed ? "done" : "todo"), updated_at: now() })
    .eq("id", taskId);
  if (error) throw error;

  console.log("Task toggled", { userId, taskId, completed });
  return { success: true, completed, message: completed ? "Task completed!" : "Task marked as to do." };
});
