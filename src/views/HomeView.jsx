import { useState } from "react";
import { useApp } from "../context/AppContext";
import { colorOf } from "../lib/constants";
import { dueInfo, DUE_TONES, formatMinutes, greeting, toDate } from "../lib/dates";
import { StudyScene, Taskie, Icon, Sparkle } from "../components/Doodles";
import TaskRow from "../components/TaskRow";
import WeeklyChart from "../components/WeeklyChart";
import { WeekStrip, DayTimeline } from "../components/Schedule";
import EmptyState from "../components/EmptyState";
import ExamCountdown from "../components/ExamCountdown";

export default function HomeView() {
  const { name, tasks, stats, prefs, ui } = useApp();
  const [day, setDay] = useState(new Date());

  const upcoming = stats.open
    .filter((t) => toDate(t.dueAt))
    .sort((a, b) => toDate(a.dueAt) - toDate(b.dueAt))
    .slice(0, 6);
  const pinned = stats.open.filter((t) => t.pinned).slice(0, 4);

  const summary =
    stats.dueToday.length > 0
      ? `You have ${stats.dueToday.length} task${stats.dueToday.length > 1 ? "s" : ""} due today${stats.overdue.length ? ` and ${stats.overdue.length} overdue` : ""}.`
      : stats.overdue.length
        ? `Nothing due today, but ${stats.overdue.length} task${stats.overdue.length > 1 ? "s are" : " is"} overdue.`
        : stats.open.length
          ? "Nothing due today – a great time to get ahead! 🌤️"
          : "Your slate is clean. Add your first task to get started!";

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      {/* ═════════ CENTRE ═════════ */}
      <div className="grid min-w-0 grid-cols-1 content-start gap-6">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-lav-500 via-lav-400 to-blush-400 p-6 text-white shadow-lift sm:p-8">
          <Sparkle className="absolute top-5 right-1/3 animate-twinkle" fill="#fff3c4" />
          <Sparkle className="absolute bottom-6 left-1/2 animate-twinkle [animation-delay:1s]" size={16} />
          <div className="absolute -top-16 -right-10 h-56 w-56 rounded-full bg-white/10" />
          <div className="absolute -bottom-20 left-10 h-40 w-40 rounded-full bg-white/10" />
          <div className="relative flex items-center gap-4">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-white/80">{greeting()},</p>
              <h2 className="mt-0.5 text-3xl font-semibold break-words sm:text-4xl">
                {name} <span className="inline-block origin-[70%_80%] animate-wave-hand">👋</span>
              </h2>
              <p className="mt-2 max-w-md text-white/90">{summary}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <button className="btn rounded-full border-0 bg-white text-lav-500 shadow-soft hover:bg-white/90" onClick={() => ui.newTask()}>
                  <Icon.plus size={18} /> New task
                </button>
                <button className="btn btn-ghost rounded-full text-white hover:bg-white/15" onClick={() => ui.go("calendar")}>
                  <Icon.calendar size={18} /> Today's schedule
                </button>
              </div>
            </div>
            <StudyScene className="hidden w-56 flex-none sm:block lg:w-64" />
          </div>
        </section>

        {/* Exam countdown */}
        <ExamCountdown />

        {/* Stat tiles */}
        <section className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          <StatTile tone="bg-peach-50" iconTone="bg-peach-400" icon={<Icon.calendar size={18} />} value={stats.dueToday.length} label="Due today" onClick={() => ui.go("calendar")} />
          <StatTile tone="bg-cloud-50" iconTone="bg-cloud-400" icon={<Icon.clock size={18} />} value={stats.inProgress} label="In progress" onClick={() => ui.go("tasks")} />
          <StatTile tone="bg-mint-50" iconTone="bg-mint-400" icon={<Icon.check size={18} />} value={stats.doneThisWeek} label="Done this week" onClick={() => ui.go("tasks")} />
          <StatTile tone="bg-lav-50" iconTone="bg-lav-500" icon={<Icon.timer size={18} />} value={formatMinutes(stats.focusThisWeek)} label="Focus this week" onClick={() => ui.go("focus")} />
        </section>

        {/* Courses */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-lg font-semibold">My courses</h3>
            <button className="btn btn-ghost btn-sm rounded-full text-primary" onClick={() => ui.go("courses")}>
              See all <Icon.arrowRight size={16} />
            </button>
          </div>
          <div className="no-scrollbar -mx-1 flex snap-x gap-4 overflow-x-auto px-1 pt-1 pb-4">
            {stats.courseStats.map(({ course, total, done, pct, next }) => {
              const c = colorOf(course);
              const due = next && dueInfo(next);
              return (
                <button
                  key={course.id}
                  onClick={() => ui.go("tasks", { courseId: course.id })}
                  className="card-soft w-60 flex-none snap-start p-4 text-left transition hover:-translate-y-1 hover:shadow-lift"
                >
                  <div className="flex items-center gap-2">
                    <span className={`grid h-9 w-9 place-items-center rounded-xl text-white ${c.dot}`}><Icon.book size={18} /></span>
                    <div className="min-w-0">
                      <p className={`text-[11px] font-bold tracking-wider uppercase ${c.text}`}>{course.code || "Course"}</p>
                      <p className="truncate font-semibold">{course.name}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex justify-between text-xs font-semibold text-muted">
                    <span>Progress</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-base-200">
                    <div className={`h-full rounded-full ${c.bar} transition-all duration-700`} style={{ width: `${pct}%` }} />
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="text-muted">{done}/{total} tasks</span>
                    {due ? (
                      <span className={`badge badge-sm border-0 font-semibold ${DUE_TONES[due.tone]}`}>{due.label}</span>
                    ) : (
                      <span className="badge badge-sm border-0 bg-base-200 text-muted">No deadlines</span>
                    )}
                  </div>
                </button>
              );
            })}
            <button
              onClick={ui.newCourse}
              className="grid w-60 flex-none snap-start place-items-center rounded-[var(--radius-box)] border-2 border-dashed border-lav-100 p-4 text-center text-sm font-semibold text-primary transition hover:bg-lav-50"
            >
              <span>
                <span className="mx-auto mb-2 grid h-10 w-10 place-items-center rounded-full bg-lav-100"><Icon.plus /></span>
                {stats.courseStats.length ? "Add course" : "Add your first course"}
              </span>
            </button>
          </div>
        </section>

        {/* Chart + upcoming */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="card-soft p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">Tasks completed</h3>
                <p className="text-xs text-muted">This week, Monday to Sunday</p>
              </div>
              <span className="badge border-0 bg-lav-50 font-semibold text-lav-700">{stats.doneThisWeek} total</span>
            </div>
            <WeeklyChart week={stats.week} />
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <MiniStat label="Focus time" value={formatMinutes(stats.focusThisWeek)} />
              <MiniStat label="Day streak" value={`${stats.streak} 🔥`} />
              <MiniStat label="Open tasks" value={stats.open.length} />
            </div>
          </div>

          <div className="card-soft p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">Upcoming deadlines</h3>
                <p className="text-xs text-muted">{stats.dueThisWeek.length} due this week</p>
              </div>
              <button className="btn btn-ghost btn-sm rounded-full text-primary" onClick={() => ui.go("tasks")}>
                View all
              </button>
            </div>
            {upcoming.length ? (
              <ul className="grid grid-cols-1 gap-2">
                {upcoming.map((t) => <TaskRow key={t.id} task={t} compact />)}
              </ul>
            ) : (
              <EmptyState
                compact
                title={tasks.length ? "No deadlines coming up" : "No tasks yet"}
                text={tasks.length ? "Add due dates to see them here." : "Plant your first task to get started 🌱"}
                action={<button className="btn btn-primary btn-sm rounded-full" onClick={() => ui.newTask()}><Icon.plus size={16} /> New task</button>}
              />
            )}
          </div>
        </section>
      </div>

      {/* ═════════ RIGHT PANEL ═════════ */}
      <aside className="grid content-start gap-6 md:grid-cols-2 xl:grid-cols-1">
        {/* Daily goal */}
        <div className="card-soft p-5 text-center">
          <div className="flex items-center justify-between text-left">
            <div>
              <h3 className="font-semibold">Daily goal</h3>
              <p className="text-xs text-muted">Finish {prefs.dailyGoal} task{prefs.dailyGoal > 1 ? "s" : ""} today</p>
            </div>
            <span className={`badge gap-1 border-0 font-bold ${stats.streak ? "bg-peach-50 text-peach-700" : "bg-base-200 text-muted"}`}>
              <span className={stats.activeToday ? "animate-flicker" : ""}>🔥</span> {stats.streak} day{stats.streak === 1 ? "" : "s"}
            </span>
          </div>
          <div className="my-4 flex justify-center">
            <div
              className="radial-progress bg-lav-50 text-primary"
              style={{ "--value": stats.goalPct, "--size": "9rem", "--thickness": "0.8rem" }}
              role="progressbar"
              aria-valuenow={stats.goalPct}
              aria-label="Daily goal progress"
            >
              <span className="grid place-items-center text-ink">
                <span className="text-3xl font-bold">{stats.completedToday}<span className="text-base text-muted">/{prefs.dailyGoal}</span></span>
                <span className="text-[11px] font-semibold text-muted">tasks done</span>
              </span>
            </div>
          </div>
          <p className="text-sm text-muted">
            {stats.goalPct >= 100 ? "Goal smashed! Treat yourself 🍡" : stats.completedToday ? "Nice progress – keep blooming!" : "Tick off a task to start your day."}
          </p>
        </div>

        {/* Schedule */}
        <div className="card-soft p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold">{day.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</h3>
            <button className="btn btn-soft btn-primary btn-xs rounded-full" onClick={() => ui.newTask({ date: day })}>
              <Icon.plus size={14} /> Add
            </button>
          </div>
          <WeekStrip selected={day} onSelect={setDay} tasks={tasks} />
          <div className="mt-4">
            <DayTimeline date={day} tasks={tasks} compact />
          </div>
        </div>

        {/* Pinned or tip */}
        {pinned.length ? (
          <div className="card-soft p-5">
            <h3 className="mb-3 font-semibold">📌 Pinned</h3>
            <ul className="grid grid-cols-1 gap-2">
              {pinned.map((t) => <TaskRow key={t.id} task={t} compact />)}
            </ul>
          </div>
        ) : (
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blush-100 to-peach-100 p-5">
            <p className="text-xs font-bold tracking-wider text-blush-700 uppercase">Focus mode</p>
            <h3 className="mt-1 text-xl font-semibold">Beat procrastination in 25 minutes</h3>
            <p className="mt-1 text-sm text-ink/70">Pick a task and let Taskie keep time.</p>
            <button className="btn btn-sm mt-4 rounded-full border-0 bg-base-100 text-blush-700" onClick={() => ui.go("focus")}>
              <Icon.play size={14} /> Start a session
            </button>
            <Taskie size={84} className="absolute -right-2 -bottom-3 animate-float" />
          </div>
        )}
      </aside>
    </div>
  );
}

function StatTile({ tone, iconTone, icon, value, label, onClick }) {
  return (
    <button onClick={onClick} className={`rounded-3xl p-4 text-left transition hover:-translate-y-1 hover:shadow-soft ${tone}`}>
      <span className={`grid h-9 w-9 place-items-center rounded-xl text-white ${iconTone}`}>{icon}</span>
      <p className="mt-3 text-2xl font-bold sm:text-3xl">{value}</p>
      <p className="text-sm font-medium text-muted">{label}</p>
    </button>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="rounded-2xl bg-base-200 p-2.5">
      <p className="font-bold">{value}</p>
      <p className="text-[11px] text-muted">{label}</p>
    </div>
  );
}
