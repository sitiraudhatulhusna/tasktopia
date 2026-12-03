// EDIT COURSE – { courseId, name?, code?, color? }
import { admin, handle, HttpError, LIMITS, COLORS, cleanText, oneOf, validateId, getOwned } from "../_shared/utils.ts";

handle("edit-course", ["courseId", "name", "code", "color"], async (data, userId) => {
  const courseId = validateId(data.courseId, "course ID");
  const updates: Record<string, unknown> = {};
  if (data.name !== undefined) updates.name = cleanText(data.name, "Course name", { max: LIMITS.courseName });
  if (data.code !== undefined) updates.code = cleanText(data.code, "Course code", { min: 0, max: LIMITS.courseCode }).toUpperCase();
  if (data.color !== undefined) updates.color = oneOf(data.color, COLORS, "Colour");
  if (Object.keys(updates).length === 0) throw new HttpError(400, "Nothing to update.");

  await getOwned("courses", courseId, userId, "Course");
  const { error } = await admin.from("courses").update(updates).eq("id", courseId);
  if (error) throw error;
  return { success: true, message: "Course updated!" };
});
