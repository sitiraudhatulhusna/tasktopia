import { useApp } from "../context/AppContext";
import { formatMinutes, formatTime, isSameDay, toDate } from "../lib/dates";
import { Taskie, Icon } from "../components/Doodles";
import CourseChip from "../components/CourseChip";

const MODES = [
  ["focus", "Focus"],
  ["short", "Short break"],
  ["long", "Long break"],
];

export default function FocusView() {
  const { timer, tasks, courseById, sessions, stats, prefs, ui } = useApp();
  const open = tasks.filter((t) => !t.completed);
  const current = tasks.find((t) => t.id === timer.taskId);
  const pct = Math.round(((timer.total - timer.remaining) / timer.total) * 100);
  const mm = String(Math.floor(timer.remaining / 60)).padStart(2, "0");
  const ss = String(timer.remaining % 60).padStart(2, "0");
  const isBreak = timer.mode !== "focus";

  const todaySessions = sessions
    .filter((s) => isSameDay(toDate(s.createdAt), new Date()))
    .sort((a, b) => (toDate(b.createdAt) ?? 0) - (toDate(a.createdAt) ?? 0));

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <section
        className={`relative overflow-hidden rounded-3xl p-6 text-center shadow-soft transition-colors duration-500 sm:p-10 ${
          isBreak ? "bg-gradient-to-br from-mint-50 to-cloud-50" : "bg-gradient-to-br from-lav-50 to-blush-50"
        }`}
      >
        <div role="tablist" className="tabs tabs-box mx-auto w-fit rounded-full bg-base-100 p-1 shadow-soft">
          {MODES.map(([id, label]) => (
            <button
              key={id}
              role="tab"
              aria-selected={timer.mode === id}
              onClick={() => timer.switchMode(id)}
              className={`tab rounded-full px-3 text-sm font-semibold sm:px-5 ${timer.mode === id ? "tab-active bg-primary text-primary-content" : "text-muted"}`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="my-8 flex justify-center">
          <div
            className={`radial-progress bg-base-100 shadow-lift ${isBreak ? "text-mint-400" : "text-primary"}`}
            style={{ "--value": pct, "--size": "min(18rem, 72vw)", "--thickness": "1rem" }}
            role="timer"
            aria-label={`${mm} minutes ${ss} seconds left`}
          >
            <div className="grid place-items-center text-ink">
              <Taskie size={64} mood={timer.running ? "happy" : "sleepy"} className={timer.running ? "animate-float" : ""} />
              <span className="mt-1 font-display text-5xl font-semibold tabular-nums sm:text-6xl">{mm}:{ss}</span>
              <span className="text-sm font-medium text-muted">
                {isBreak ? "Time to recharge ☕" : timer.running ? "Stay with it…" : "Ready when you are"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3">
          <button className="btn btn-circle btn-ghost btn-lg" onClick={timer.reset} aria-label="Reset timer">
            <Icon.reset size={22} />
          </button>
          {timer.running ? (
            <button className="btn btn-primary btn-lg rounded-full px-10 shadow-lift" onClick={timer.pause}>
              <Icon.pause size={22} /> Pause
            </button>
          ) : (
            <button className="btn btn-primary btn-lg rounded-full px-10 shadow-lift" onClick={timer.start}>
              <Icon.play size={22} /> {timer.remaining < timer.total ? "Resume" : "Start"}
            </button>
          )}
          <span className="w-12" />
        </div>

        <div className="mx-auto mt-8 max-w-md text-left">
          <label className="grid gap-1.5">
            <span className="text-sm font-semibold">What are you working on?</span>
            <select className="select w-full rounded-full bg-base-100" value={timer.taskId} onChange={(e) => timer.setTaskId(e.target.value)}>
              <option value="">Just focusing (no task)</option>
              {open.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
            </select>
          </label>
          {current && (
            <div className="mt-3 flex items-center gap-2 rounded-2xl bg-base-100 p-3 shadow-soft">
              <span className="text-xl">🎯</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{current.title}</p>
                <div className="mt-0.5 flex items-center gap-2 text-xs text-muted">
                  <CourseChip course={courseById[current.courseId]} />
                  <span>{formatMinutes(current.focusMinutes || 0)} focused so far</span>
                </div>
              </div>
              <button className="btn btn-ghost btn-xs rounded-full" onClick={() => ui.openTask(current)}>Open</button>
            </div>
          )}
        </div>

        <p className="mt-6 text-xs text-muted">
          {prefs.focusMin} min focus · {prefs.shortMin} min short break · {prefs.longMin} min long break after 4 sessions.{" "}
          <button className="link text-primary" onClick={() => ui.go("profile")}>Change</button>
        </p>
      </section>

      <aside className="grid content-start gap-6">
        <div className="card-soft p-5">
          <h3 className="font-semibold">Today</h3>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-lav-50 p-3">
              <p className="text-2xl font-bold">{formatMinutes(stats.focusToday)}</p>
              <p className="text-xs text-muted">focused</p>
            </div>
            <div className="rounded-2xl bg-blush-50 p-3">
              <p className="text-2xl font-bold">{stats.sessionsToday}</p>
              <p className="text-xs text-muted">sessions</p>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5" aria-label={`${timer.cycles % 4} of 4 sessions until a long break`}>
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={`h-2 flex-1 rounded-full ${i < timer.cycles % 4 ? "bg-primary" : "bg-base-300"}`} />
            ))}
          </div>
          <p className="mt-1.5 text-xs text-muted">Sessions until your long break</p>
        </div>

        <div className="card-soft p-5">
          <h3 className="mb-3 font-semibold">Session log</h3>
          {todaySessions.length === 0 ? (
            <p className="text-sm text-muted">No sessions yet today. Your first one is the hardest – you've got this! 💪</p>
          ) : (
            <ul className="grid grid-cols-1 gap-2">
              {todaySessions.slice(0, 8).map((s) => {
                const t = tasks.find((x) => x.id === s.taskId);
                return (
                  <li key={s.id} className="flex items-center gap-3 rounded-2xl bg-base-200 p-2.5 text-sm">
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-lav-100 text-lav-700"><Icon.timer size={16} /></span>
                    <span className="min-w-0 flex-1 truncate font-medium">{t?.title || "Free focus"}</span>
                    <span className="text-xs text-muted">{s.minutes}m · {toDate(s.createdAt) ? formatTime(toDate(s.createdAt)) : "now"}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-peach-50 to-lemon-50 p-5">
          <p className="text-xs font-bold tracking-wider text-peach-700 uppercase">How it helps</p>
          <ul className="mt-2 grid gap-1.5 text-sm">
            <li>🍅 Work in short, focused bursts</li>
            <li>📵 Keep your phone away until the chime</li>
            <li>☕ Take the break – it helps you remember</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
