// CREATE COURSE – { name, code?, color? }
import { admin, handle, HttpError, LIMITS, COLORS, cleanText, oneOf, countOwned } from "../_shared/utils.ts";

handle("create-course", ["name", "code", "color"], async (data, userId) => {
  const course = {
    user_id: userId,
    name: cleanText(data.name, "Course name", { max: LIMITS.courseName }),
    code: data.code === undefined ? "" : cleanText(data.code, "Course code", { min: 0, max: LIMITS.courseCode }).toUpperCase(),
    color: data.color === undefined ? "lav" : oneOf(data.color, COLORS, "Colour"),
  };

  if ((await countOwned("courses", userId)) >= LIMITS.coursesPerUser) {
    throw new HttpError(429, `You can have up to ${LIMITS.coursesPerUser} courses.`);
  }

  const { data: row, error } = await admin.from("courses").insert(course).select("id").single();
  if (error) throw error;
  return { success: true, message: "Course added!", courseId: row.id };
});
