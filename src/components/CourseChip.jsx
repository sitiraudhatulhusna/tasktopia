import { colorOf } from "../lib/constants";

export default function CourseChip({ course, className = "" }) {
  if (!course) return null;
  const c = colorOf(course);
  return (
    <span className={`badge badge-sm max-w-[11rem] gap-1.5 border-0 font-semibold ${c.chip} ${className}`} title={course.name}>
      <span className={`h-1.5 w-1.5 flex-none rounded-full ${c.dot}`} />
      <span className="truncate">{course.code || course.name}</span>
    </span>
  );
}
