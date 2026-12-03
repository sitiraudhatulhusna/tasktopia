import { useEffect, useState } from "react";
import { useApp } from "../context/AppContext";
import { formatDate, formatTime, startOfDay, toDate } from "../lib/dates";
import CourseChip from "./CourseChip";
import { Icon } from "./Doodles";

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/**
 * Live countdown to the next exam (tasks with type "Exam").
 * All-day exams count down to the start of that day.
 */
export default function ExamCountdown() {
  const { tasks, courseById, ui } = useApp();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), SECOND);
    return () => clearInterval(id);
  }, []);

  const exams = tasks
    .filter((t) => t.category === "exam" && !t.completed && toDate(t.dueAt) && toDate(t.dueAt).getTime() > now)
    .map((t) => {
      const due = toDate(t.dueAt);
      const target = t.allDay ? startOfDay(due).getTime() : due.getTime();
      return { task: t, due, target };
    })
    .sort((a, b) => a.target - b.target);

  /* ───── no exams yet ───── */
  if (exams.length === 0) {
    return (
      <section className="card-soft flex flex-wrap items-center gap-4 p-5">
        <span className="grid h-12 w-12 flex-none place-items-center rounded-2xl bg-coral-50 text-2xl">🎓</span>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">Exam countdown</h3>
          <p className="text-sm text-muted">Add your exam dates and Taskie will count down the days for you.</p>
        </div>
        <button className="btn btn-soft btn-primary btn-sm rounded-full" onClick={() => ui.newTask({ category: "exam" })}>
          <Icon.plus size={16} /> Add an exam
        </button>
      </section>
    );
  }

  const { task, due, target } = exams[0];
  const left = Math.max(0, target - now);
  const examDay = left === 0; // all-day exam that is happening today
  const days = Math.floor(left / DAY);
  const hours = Math.floor((left % DAY) / HOUR);
  const minutes = Math.floor((left % HOUR) / MINUTE);
  const seconds = Math.floor((left % MINUTE) / SECOND);

  const tone =
    left < 2 * DAY
      ? { card: "from-coral-400 to-blush-400", label: "Almost here – you've got this! 💪" }
      : left < 7 * DAY
        ? { card: "from-peach-400 to-coral-400", label: "Revision time! 📖" }
        : { card: "from-lav-500 to-cloud-400", label: "Plenty of time – start early 🌱" };

  const subs = task.subtasks || [];
  const prep = subs.length ? Math.round((subs.filter((s) => s.done).length / subs.length) * 100) : null;

  const units = [
    ["days", days],
    ["hrs", hours],
    ["min", minutes],
    ["sec", seconds],
  ];

  return (
    <section className={`relative overflow-hidden rounded-3xl bg-gradient-to-br p-5 text-white shadow-lift sm:p-6 ${tone.card}`}>
      <div className="absolute -top-14 -right-10 h-44 w-44 rounded-full bg-white/10" />
      <div className="absolute -bottom-16 left-1/3 h-36 w-36 rounded-full bg-white/10" />

      <div className="relative flex flex-wrap items-center gap-5">
        <div className="min-w-0 flex-1 basis-60">
          <p className="text-xs font-bold tracking-wider text-white/80 uppercase">🎓 Next exam</p>
          <h3 className="mt-1 truncate text-2xl font-semibold">{task.title}</h3>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-white/90">
            <CourseChip course={courseById[task.courseId]} />
            <span>
              {formatDate(due, { weekday: "short", day: "numeric", month: "short" })}
              {task.allDay ? "" : ` · ${formatTime(due)}`}
            </span>
          </div>
          <p className="mt-2 text-sm font-medium text-white/90">{examDay ? "It's exam day – good luck! 🍀" : tone.label}</p>
        </div>

        {examDay ? (
          <div className="rounded-2xl bg-white/15 px-6 py-4 text-center backdrop-blur">
            <p className="font-display text-4xl font-semibold">Today!</p>
          </div>
        ) : (
          <div className="grid auto-cols-max grid-flow-col gap-2 text-center sm:gap-3" role="timer" aria-label={`${days} days ${hours} hours ${minutes} minutes left`}>
            {units.map(([label, value]) => (
              <div key={label} className="flex min-w-16 flex-col items-center rounded-2xl bg-white/15 px-2 py-2.5 backdrop-blur sm:min-w-[4.5rem]">
                <span className="countdown font-mono text-3xl font-bold sm:text-4xl">
                  <span style={{ "--value": value, "--digits": label === "days" && value > 99 ? 3 : 2 }} aria-hidden="true">{value}</span>
                </span>
                <span className="text-[11px] font-semibold tracking-wider text-white/80 uppercase">{label}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="relative mt-5 flex flex-wrap items-center gap-3">
        {prep !== null && (
          <div className="flex min-w-48 flex-1 items-center gap-2 text-sm">
            <span className="font-semibold whitespace-nowrap">Revision {prep}%</span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/25">
              <div className="h-full rounded-full bg-white transition-all duration-700" style={{ width: `${prep}%` }} />
            </div>
          </div>
        )}
        <div className="ml-auto flex gap-2">
          <button className="btn btn-sm rounded-full border-0 bg-white/20 text-white hover:bg-white/30" onClick={() => ui.openTask(task)}>
            Details
          </button>
          <button className="btn btn-sm rounded-full border-0 bg-white text-[#2d2a4a] hover:bg-white/90" onClick={() => ui.focusOn(task)}>
            <Icon.timer size={16} /> Start revising
          </button>
        </div>
      </div>

      {exams.length > 1 && (
        <p className="relative mt-4 border-t border-white/20 pt-3 text-xs text-white/85">
          Also coming up:{" "}
          {exams.slice(1, 4).map(({ task: t, target: tg }, i) => (
            <button key={t.id} className="font-semibold underline-offset-2 hover:underline" onClick={() => ui.openTask(t)}>
              {i > 0 && " · "}
              {t.title} ({Math.max(0, Math.ceil((tg - now) / DAY))}d)
            </button>
          ))}
        </p>
      )}
    </section>
  );
}
