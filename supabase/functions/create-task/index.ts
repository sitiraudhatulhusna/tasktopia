// CREATE TASK – { title, description?, courseId?, category?, priority?, dueAt?, allDay?, subtasks? }
import {
  admin, handle, HttpError, LIMITS, CATEGORIES, PRIORITIES,
  cleanText, oneOf, validateDue, validateSubtasks, validateCourse, countOwned, statusFields,
} from "../_shared/utils.ts";

handle("create-task", ["title", "description", "courseId", "category", "priority", "dueAt", "allDay", "subtasks"], async (data, userId) => {
  const task = {
    user_id: userId, // ← verified id from the access token, never from the body
    title: cleanText(data.title, "Task title", { max: LIMITS.title }),
    description: data.description === undefined ? "" : cleanText(data.description, "Notes", { min: 0, max: LIMITS.description }),
    category: data.category === undefined ? "assignment" : oneOf(data.category, CATEGORIES, "Category"),
    priority: data.priority === undefined ? "medium" : oneOf(data.priority, PRIORITIES, "Priority"),
    due_at: data.dueAt === undefined ? null : validateDue(data.dueAt),
    all_day: data.allDay !== false,
    subtasks: data.subtasks === undefined ? [] : validateSubtasks(data.subtasks),
    course_id: await validateCourse(data.courseId, userId),
    ...statusFields("todo"),
  };

  if ((await countOwned("tasks", userId)) >= LIMITS.tasksPerUser) {
    throw new HttpError(429, `You can keep up to ${LIMITS.tasksPerUser} tasks. Delete some first.`);
  }

  const { data: row, error } = await admin.from("tasks").insert(task).select("id").single();
  if (error) throw error;
  console.log("Task created", { userId, taskId: row.id });
  return { success: true, message: "Task added!", taskId: row.id };
});
