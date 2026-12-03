// DELETE COURSE – { courseId }
// Its tasks are kept: the database sets their course_id to null (ON DELETE SET NULL).
import { admin, handle, validateId, getOwned } from "../_shared/utils.ts";

handle("delete-course", ["courseId"], async (data, userId) => {
  const courseId = validateId(data.courseId, "course ID");
  await getOwned("courses", courseId, userId, "Course");

  const { error } = await admin.from("courses").delete().eq("id", courseId);
  if (error) throw error;
  return { success: true, message: "Course deleted." };
});
