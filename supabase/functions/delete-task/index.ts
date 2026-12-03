// DELETE TASK – { taskId }
import { admin, handle, validateId, getOwned } from "../_shared/utils.ts";

handle("delete-task", ["taskId"], async (data, userId) => {
  const taskId = validateId(data.taskId, "task ID");
  await getOwned("tasks", taskId, userId, "Task");

  const { error } = await admin.from("tasks").delete().eq("id", taskId);
  if (error) throw error;

  console.log("Task deleted", { userId, taskId });
  return { success: true, message: "Task deleted." };
});
