import { useApp } from "../context/AppContext";
import { colorOf } from "../lib/constants";
import { addDays, formatTime, isSameDay, startOfWeek, toDate } from "../lib/dates";
import { Icon } from "./Doodles";
import EmptyState from "./EmptyState";

/** Mon–Sun strip with arrows; dot = something due that day. */
export function WeekStrip({ selected, onSelect, tasks }) {
  const start = startOfWeek(selected);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const today = new Date();
  return (
    <div className="flex items-center gap-1">
      <button className="btn btn-ghost btn-xs btn-circle" onClick={() => onSelect(addDays(selected, -7))} aria-label="Previous week">
        <Icon.left size={16} />
      </button>
      <div className="grid flex-1 grid-cols-7 gap-1">
        {days.map((d) => {
          const active = isSameDay(d, selected);
          const has = tasks.some((t) => !t.completed && isSameDay(toDate(t.dueAt), d));
          return (
            <button
              key={d.toISOString()}
              onClick={() => onSelect(d)}
              className={`flex flex-col items-center rounded-2xl py-2 transition ${
                active ? "bg-primary text-primary-content shadow-soft" : "hover:bg-lav-50"
              }`}
              aria-pressed={active}
              aria-label={d.toDateString()}
            >
              <span className={`text-[10px] font-semibold uppercase ${active ? "opacity-80" : "text-muted"}`}>
                {d.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 3)}
              </span>
              <span className={`text-sm font-bold ${isSameDay(d, today) && !active ? "text-primary" : ""}`}>{d.getDate()}</span>
              <span className={`mt-0.5 h-1 w-1 rounded-full ${has ? (active ? "bg-white" : "bg-blush-400") : "bg-transparent"}`} />
            </button>
          );
        })}
      </div>
      <button className="btn btn-ghost btn-xs btn-circle" onClick={() => onSelect(addDays(selected, 7))} aria-label="Next week">
        <Icon.right size={16} />
      </button>
    </div>
  );
}

/** Tasks due on one day, laid out like a timetable. */
export function DayTimeline({ date, tasks, compact = false }) {
  const { courseById, ui } = useApp();
  const list = tasks
    .filter((t) => isSameDay(toDate(t.dueAt), date))
    .sort((a, b) => (a.allDay === b.allDay ? toDate(a.dueAt) - toDate(b.dueAt) : a.allDay ? -1 : 1));

  if (list.length === 0) {
    return (
      <EmptyState
        compact
        title="Nothing due"
        text="A free day! Plan ahead or enjoy the break."
        action={
          <button className="btn btn-sm btn-soft btn-primary rounded-full" onClick={() => ui.newTask({ date })}>
            <Icon.plus size={16} /> Add task
          </button>
        }
      />
    );
  }

  return (
    <ol className="grid grid-cols-1 gap-2.5">
      {list.map((t) => {
        const c = colorOf(courseById[t.courseId]);
        const time = t.allDay ? "All day" : formatTime(toDate(t.dueAt));
        return (
          <li key={t.id} className="flex min-w-0 gap-3">
            <span className={`w-14 flex-none pt-2.5 text-right text-[11px] font-semibold text-muted ${compact ? "w-12" : ""}`}>{time}</span>
            <button
              onClick={() => ui.openTask(t)}
              className={`min-w-0 flex-1 cursor-pointer rounded-2xl border-l-4 p-3 text-left transition hover:-translate-y-0.5 hover:shadow-soft ${c.soft} ${c.border}`}
            >
              <p className={`truncate text-sm font-semibold ${t.completed ? "text-muted line-through" : ""}`}>{t.title}</p>
              <p className="truncate text-xs text-muted">
                {courseById[t.courseId]?.name || "No course"}
                {t.completed ? " · done ✿" : ""}
              </p>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
