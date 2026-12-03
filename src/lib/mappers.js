/* Turn database rows (snake_case, ISO text dates) into the shape the UI uses. */

const date = (v) => (v ? new Date(v) : null);

export const mapTask = (r) => ({
  id: r.id,
  uid: r.user_id,
  title: r.title,
  description: r.description || "",
  courseId: r.course_id,
  category: r.category,
  priority: r.priority,
  status: r.status,
  completed: r.completed,
  dueAt: date(r.due_at),
  allDay: r.all_day,
  pinned: r.pinned,
  subtasks: Array.isArray(r.subtasks) ? r.subtasks : [],
  focusMinutes: r.focus_minutes || 0,
  createdAt: date(r.created_at),
  updatedAt: date(r.updated_at),
  completedAt: date(r.completed_at),
});

export const mapCourse = (r) => ({
  id: r.id,
  uid: r.user_id,
  name: r.name,
  code: r.code || "",
  color: r.color,
  createdAt: date(r.created_at),
});

export const mapSession = (r) => ({
  id: r.id,
  uid: r.user_id,
  taskId: r.task_id,
  minutes: r.minutes,
  createdAt: date(r.created_at),
});

/** Supabase Auth user → the small user object the app uses. */
export const mapUser = (u) =>
  u
    ? {
        uid: u.id,
        email: u.email || "",
        displayName: String(u.user_metadata?.display_name || "").slice(0, 40),
        metadata: { creationTime: u.created_at, lastSignInTime: u.last_sign_in_at },
      }
    : null;
