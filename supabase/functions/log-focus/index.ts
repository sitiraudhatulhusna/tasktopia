// LOG FOCUS SESSION – { minutes, taskId? }
import { admin, handle, HttpError, LIMITS, validateId, getOwned } from "../_shared/utils.ts";

handle("log-focus", ["minutes", "taskId"], async (data, userId) => {
  const minutes = data.minutes;
  if (typeof minutes !== "number" || !Number.isInteger(minutes) || minutes < 1 || minutes > LIMITS.focusMinutes) {
    throw new HttpError(400, `Focus minutes must be a whole number from 1 to ${LIMITS.focusMinutes}.`);
  }

  let taskId: string | null = null;
  if (data.taskId) {
    taskId = validateId(data.taskId, "task ID");
    const task = await getOwned("tasks", taskId, userId, "Task");
    const { error } = await admin
      .from("tasks")
      .update({ focus_minutes: Number(task.focus_minutes || 0) + minutes })
      .eq("id", taskId);
    if (error) throw error;
  }

  const { error } = await admin.from("focus_sessions").insert({ user_id: userId, minutes, task_id: taskId });
  if (error) throw error;
  return { success: true, message: `Nice! ${minutes} focused minutes logged.` };
});
