import { addDays, dayKey, isSameDay, startOfDay, startOfWeek, toDate } from "./dates";

/** All the numbers the dashboard, profile and badges need – computed once. */
export function computeStats(tasks, sessions, courses, dailyGoal) {
  const now = new Date();
  const today = startOfDay(now);
  const weekStart = startOfWeek(now);
  const weekEnd = addDays(weekStart, 7);

  const open = tasks.filter((t) => !t.completed);
  const done = tasks.filter((t) => t.completed);

  const dueToday = open.filter((t) => isSameDay(toDate(t.dueAt), now));
  const overdue = open.filter((t) => toDate(t.dueAt) && toDate(t.dueAt) < now);
  const dueSoon = open.filter((t) => {
    const d = toDate(t.dueAt);
    return d && d >= now && d - now <= 24 * 60 * 60 * 1000;
  });
  const dueThisWeek = open.filter((t) => {
    const d = toDate(t.dueAt);
    return d && d >= today && d < weekEnd;
  });

  const completedToday = done.filter((t) => isSameDay(toDate(t.completedAt), now)).length;

  // Weekly series: tasks completed per day (Mon–Sun)
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(weekStart, i);
    return {
      day,
      label: day.toLocaleDateString(undefined, { weekday: "short" }),
      tasks: done.filter((t) => isSameDay(toDate(t.completedAt), day)).length,
      focus: sessions.filter((s) => isSameDay(toDate(s.createdAt), day)).reduce((a, s) => a + s.minutes, 0),
      isToday: isSameDay(day, now),
    };
  });
  const doneThisWeek = week.reduce((a, d) => a + d.tasks, 0);
  const focusThisWeek = week.reduce((a, d) => a + d.focus, 0);
  const focusToday = week.find((d) => d.isToday)?.focus || 0;
  const focusTotal = sessions.reduce((a, s) => a + s.minutes, 0);
  const sessionsToday = sessions.filter((s) => isSameDay(toDate(s.createdAt), now)).length;

  // Streak: consecutive active days (finished a task or focused), ending today or yesterday
  const active = new Set();
  done.forEach((t) => toDate(t.completedAt) && active.add(dayKey(toDate(t.completedAt))));
  sessions.forEach((s) => toDate(s.createdAt) && active.add(dayKey(toDate(s.createdAt))));
  let streak = 0;
  let cursor = active.has(dayKey(today)) ? today : addDays(today, -1);
  while (active.has(dayKey(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  const activeToday = active.has(dayKey(today));

  // Per-course progress
  const courseStats = courses.map((c) => {
    const list = tasks.filter((t) => t.courseId === c.id);
    const doneCount = list.filter((t) => t.completed).length;
    const next = list
      .filter((t) => !t.completed && toDate(t.dueAt))
      .sort((a, b) => toDate(a.dueAt) - toDate(b.dueAt))[0];
    return {
      course: c,
      total: list.length,
      done: doneCount,
      pct: list.length ? Math.round((doneCount / list.length) * 100) : 0,
      next,
    };
  });

  const goalPct = Math.min(100, Math.round((completedToday / Math.max(1, dailyGoal)) * 100));

  return {
    open, done, dueToday, overdue, dueSoon, dueThisWeek,
    completedToday, goalPct, week, doneThisWeek,
    focusThisWeek, focusToday, focusTotal, sessionsToday,
    streak, activeToday, courseStats,
    inProgress: tasks.filter((t) => t.status === "doing").length,
  };
}

/** Fun badges students unlock as they use the app. */
export function computeBadges(tasks, stats, courses) {
  const doneEarly = stats.done.some((t) => {
    const due = toDate(t.dueAt);
    const at = toDate(t.completedAt);
    return due && at && due - at >= 2 * 24 * 60 * 60 * 1000;
  });
  return [
    { id: "seed", emoji: "🌱", name: "First Seed", desc: "Add your first task", unlocked: tasks.length >= 1 },
    { id: "bloom", emoji: "🌸", name: "First Bloom", desc: "Complete a task", unlocked: stats.done.length >= 1 },
    { id: "garden", emoji: "🌻", name: "Busy Garden", desc: "Complete 10 tasks", unlocked: stats.done.length >= 10 },
    { id: "organised", emoji: "📚", name: "Organised", desc: "Add 3 courses", unlocked: courses.length >= 3 },
    { id: "focus", emoji: "⏱️", name: "Deep Focus", desc: "Focus for 2 hours in total", unlocked: stats.focusTotal >= 120 },
    { id: "streak", emoji: "🔥", name: "On Fire", desc: "Keep a 3-day streak", unlocked: stats.streak >= 3 },
    { id: "early", emoji: "🐦", name: "Early Bird", desc: "Finish a task 2+ days early", unlocked: doneEarly },
    { id: "goal", emoji: "🎯", name: "Goal Getter", desc: "Hit your daily goal", unlocked: stats.goalPct >= 100 },
  ];
}
