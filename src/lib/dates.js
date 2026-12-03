/* Small date helpers (local time). */

export const DAY = 24 * 60 * 60 * 1000;

export const toDate = (ts) => (ts?.toDate ? ts.toDate() : ts instanceof Date ? ts : null);

export const startOfDay = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

export const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

export const isSameDay = (a, b) =>
  !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/** Monday-based week start. */
export const startOfWeek = (d) => {
  const x = startOfDay(d);
  const day = (x.getDay() + 6) % 7; // Mon=0 … Sun=6
  return addDays(x, -day);
};

export const dayKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const formatTime = (d) => d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

export const formatDate = (d, opts = { day: "numeric", month: "short" }) => d.toLocaleDateString(undefined, opts);

/** Whole days between today and the given date (negative = past). */
export const daysFromToday = (d) => Math.round((startOfDay(d) - startOfDay(new Date())) / DAY);

/** Friendly due label + tone for a task. */
export function dueInfo(task, now = new Date()) {
  const due = toDate(task.dueAt);
  if (!due) return null;
  const days = daysFromToday(due);
  const time = task.allDay ? "" : ` · ${formatTime(due)}`;
  const overdue = !task.completed && due < now;

  if (overdue) {
    const label = days === 0 ? `Overdue${time}` : `Overdue ${-days}d`;
    return { label, tone: "overdue", due, days };
  }
  if (days === 0) return { label: `Today${time}`, tone: "soon", due, days };
  if (days === 1) return { label: `Tomorrow${time}`, tone: "soon", due, days };
  if (days < 7) return { label: `${days} days left`, tone: "normal", due, days };
  return { label: formatDate(due), tone: "later", due, days };
}

export const DUE_TONES = {
  overdue: "bg-coral-50 text-coral-700",
  soon: "bg-peach-50 text-peach-700",
  normal: "bg-lav-50 text-lav-700",
  later: "bg-base-200 text-muted",
};

/** <input type="date"> / <input type="time"> helpers */
export const toDateInput = (d) => (d ? dayKey(d) : "");
export const toTimeInput = (d) =>
  d ? `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}` : "";

/** Combine date + optional time strings into ms. No time → 11:59 PM (all-day). */
export function combineDue(dateStr, timeStr) {
  if (!dateStr) return { dueAt: null, allDay: true };
  const [y, m, d] = dateStr.split("-").map(Number);
  if (timeStr) {
    const [h, min] = timeStr.split(":").map(Number);
    return { dueAt: new Date(y, m - 1, d, h, min).getTime(), allDay: false };
  }
  return { dueAt: new Date(y, m - 1, d, 23, 59).getTime(), allDay: true };
}

/** 6×7 grid of dates for a month view (Monday first). */
export function monthGrid(year, month) {
  const first = new Date(year, month, 1);
  const start = startOfWeek(first);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

export const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
};

export const formatMinutes = (min) => {
  if (!min) return "0m";
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h}h ${m ? `${m}m` : ""}`.trim() : `${m}m`;
};
