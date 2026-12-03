// EDIT TASK – { taskId, ...any task fields }
import {
  admin, handle, HttpError, LIMITS, CATEGORIES, PRIORITIES, STATUSES,
  cleanText, oneOf, validateId, validateDue, validateSubtasks, validateCourse, getOwned, statusFields, now,
} from "../_shared/utils.ts";

handle("edit-task", ["taskId", "title", "description", "courseId", "category", "priority", "dueAt", "allDay", "subtasks", "pinned", "status"], async (data, userId) => {
  const taskId = validateId(data.taskId, "task ID");
  const updates: Record<string, unknown> = {};

  if (data.title !== undefined) updates.title = cleanText(data.title, "Task title", { max: LIMITS.title });
  if (data.description !== undefined) updates.description = cleanText(data.description, "Notes", { min: 0, max: LIMITS.description });
  if (data.category !== undefined) updates.category = oneOf(data.category, CATEGORIES, "Category");
  if (data.priority !== undefined) updates.priority = oneOf(data.priority, PRIORITIES, "Priority");
  if (data.dueAt !== undefined) updates.due_at = validateDue(data.dueAt);
  if (data.allDay !== undefined) updates.all_day = data.allDay === true;
  if (data.pinned !== undefined) updates.pinned = data.pinned === true;
  if (data.subtasks !== undefined) updates.subtasks = validateSubtasks(data.subtasks);
  if (data.courseId !== undefined) updates.course_id = await validateCourse(data.courseId, userId);
  if (data.status !== undefined) Object.assign(updates, statusFields(oneOf(data.status, STATUSES, "Status")));

  if (Object.keys(updates).length === 0) throw new HttpError(400, "Nothing to update.");

  const task = await getOwned("tasks", taskId, userId, "Task");
  // Keep the original completion time if it was already done
  if (updates.status === "done" && task.status === "done") delete updates.completed_at;

  const { error } = await admin.from("tasks").update({ ...updates, updated_at: now() }).eq("id", taskId);
  if (error) throw error;

  console.log("Task edited", { userId, taskId, fields: Object.keys(updates) });
  return { success: true, message: "Task updated!" };
});
