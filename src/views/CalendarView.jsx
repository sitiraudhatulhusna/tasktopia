import { useState } from "react";
import { useApp } from "../context/AppContext";
import { colorOf } from "../lib/constants";
import { formatDate, isSameDay, monthGrid, toDate } from "../lib/dates";
import { DayTimeline } from "../components/Schedule";
import { Icon } from "../components/Doodles";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function CalendarView() {
  const { tasks, courseById, ui } = useApp();
  const [selected, setSelected] = useState(new Date());
  const [cursor, setCursor] = useState({ y: new Date().getFullYear(), m: new Date().getMonth() });

  const days = monthGrid(cursor.y, cursor.m);
  const today = new Date();
  const shift = (n) =>
    setCursor(({ y, m }) => {
      const d = new Date(y, m + n, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });
  const jumpToday = () => {
    setSelected(new Date());
    setCursor({ y: today.getFullYear(), m: today.getMonth() });
  };

  const tasksOn = (d) => tasks.filter((t) => isSameDay(toDate(t.dueAt), d));
  const selectedTasks = tasksOn(selected);
  const openCount = selectedTasks.filter((t) => !t.completed).length;

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      {/* Month grid */}
      <section className="card-soft p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <h2 className="mr-auto text-xl font-semibold">
            {new Date(cursor.y, cursor.m, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" })}
          </h2>
          <button className="btn btn-ghost btn-sm rounded-full" onClick={jumpToday}>Today</button>
          <div className="join">
            <button className="btn btn-sm join-item btn-ghost border-base-300" onClick={() => shift(-1)} aria-label="Previous month"><Icon.left size={16} /></button>
            <button className="btn btn-sm join-item btn-ghost border-base-300" onClick={() => shift(1)} aria-label="Next month"><Icon.right size={16} /></button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold tracking-wider text-muted uppercase sm:gap-2">
          {WEEKDAYS.map((d) => <span key={d} className="py-1">{d}</span>)}
        </div>
        <div className="mt-1 grid grid-cols-7 gap-1 sm:gap-2">
          {days.map((d) => {
            const inMonth = d.getMonth() === cursor.m;
            const list = tasksOn(d);
            const isSel = isSameDay(d, selected);
            const isToday = isSameDay(d, today);
            return (
              <button
                key={d.toISOString()}
                onClick={() => setSelected(d)}
                aria-pressed={isSel}
                aria-label={`${d.toDateString()}, ${list.length} task${list.length === 1 ? "" : "s"}`}
                className={`flex min-h-16 flex-col rounded-2xl p-1.5 text-left transition sm:min-h-24 sm:p-2 ${
                  isSel ? "bg-primary text-primary-content shadow-soft" : inMonth ? "bg-base-200 hover:bg-lav-50" : "opacity-40 hover:opacity-70"
                }`}
              >
                <span
                  className={`grid h-6 w-6 place-items-center rounded-full text-xs font-bold ${
                    isToday && !isSel ? "bg-primary text-primary-content" : ""
                  }`}
                >
                  {d.getDate()}
                </span>
                {/* phones: coloured dots */}
                <span className="mt-auto flex flex-wrap gap-0.5 sm:hidden">
                  {list.slice(0, 4).map((t) => (
                    <span key={t.id} className={`h-1.5 w-1.5 rounded-full ${isSel ? "bg-white" : colorOf(courseById[t.courseId]).dot}`} />
                  ))}
                </span>
                {/* larger screens: mini titles */}
                <span className="mt-1 hidden w-full gap-0.5 sm:grid">
                  {list.slice(0, 2).map((t) => (
                    <span
                      key={t.id}
                      className={`truncate rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                        isSel ? "bg-white/20" : `${colorOf(courseById[t.courseId]).chip}`
                      } ${t.completed ? "line-through opacity-60" : ""}`}
                    >
                      {t.title}
                    </span>
                  ))}
                  {list.length > 2 && <span className={`text-[10px] font-semibold ${isSel ? "" : "text-muted"}`}>+{list.length - 2} more</span>}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected day */}
      <section className="card-soft h-fit p-5">
        <div className="mb-4 flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-bold tracking-wider text-primary uppercase">
              {isSameDay(selected, today) ? "Today" : formatDate(selected, { weekday: "long" })}
            </p>
            <h3 className="text-xl font-semibold">{formatDate(selected, { day: "numeric", month: "long" })}</h3>
            <p className="text-xs text-muted">
              {selectedTasks.length ? `${openCount} open · ${selectedTasks.length - openCount} done` : "No tasks due"}
            </p>
          </div>
          <button className="btn btn-primary btn-sm rounded-full" onClick={() => ui.newTask({ date: selected })}>
            <Icon.plus size={16} /> Add
          </button>
        </div>
        <DayTimeline date={selected} tasks={tasks} />
      </section>
    </div>
  );
}
