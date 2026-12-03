import { useState } from "react";
import { useApp } from "../context/AppContext";
import { PRIORITIES, STATUSES } from "../lib/constants";
import { dueInfo, DUE_TONES } from "../lib/dates";
import CourseChip from "./CourseChip";
import { Icon } from "./Doodles";

const ORDER = ["todo", "doing", "done"];

/** Kanban board: drag cards between To do / In progress / Done. */
export default function BoardView({ tasks }) {
  const { actions, ui, courseById } = useApp();
  const [over, setOver] = useState(null);

  const move = (task, status) => task.status !== status && actions.update(task.id, { status });

  return (
    <div className="no-scrollbar -mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-2 md:grid md:grid-cols-3 md:overflow-visible">
      {ORDER.map((status) => {
        const s = STATUSES[status];
        const list = tasks.filter((t) => t.status === status);
        return (
          <section
            key={status}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(status);
            }}
            onDragLeave={() => setOver(null)}
            onDrop={(e) => {
              e.preventDefault();
              setOver(null);
              const task = tasks.find((t) => t.id === e.dataTransfer.getData("text/plain"));
              if (task) move(task, status);
            }}
            className={`flex w-[82vw] max-w-sm flex-none snap-start flex-col rounded-3xl p-3 transition md:w-auto md:max-w-none ${s.soft} ${
              over === status ? "ring-2 ring-lav-400 ring-offset-2" : ""
            }`}
          >
            <header className="mb-3 flex items-center justify-between px-1">
              <h3 className="flex items-center gap-2 text-sm font-bold tracking-wider uppercase">
                <span className={`h-2.5 w-2.5 rounded-full ${s.dot}`} /> {s.label}
                <span className="badge badge-sm border-0 bg-base-100 font-bold">{list.length}</span>
              </h3>
              {status === "todo" && (
                <button className="btn btn-ghost btn-xs btn-circle" onClick={() => ui.newTask()} aria-label="Add task">
                  <Icon.plus size={16} />
                </button>
              )}
            </header>

            <ul className="grid min-h-24 content-start gap-2.5">
              {list.length === 0 && (
                <li className="rounded-2xl border-2 border-dashed border-base-300 p-4 text-center text-xs text-muted">
                  Drop tasks here
                </li>
              )}
              {list.map((task) => {
                const due = dueInfo(task);
                const subs = task.subtasks || [];
                const subDone = subs.filter((x) => x.done).length;
                const idx = ORDER.indexOf(status);
                return (
                  <li
                    key={task.id}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData("text/plain", task.id)}
                    className="card-soft group/card animate-slide-in cursor-grab p-3.5 active:cursor-grabbing"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <CourseChip course={courseById[task.courseId]} />
                      <span className={`ml-auto h-2.5 w-2.5 rounded-full ${(PRIORITIES[task.priority] || PRIORITIES.medium).dot}`} title={`${task.priority} priority`} />
                    </div>
                    <button className="block w-full cursor-pointer text-left font-semibold break-words" onClick={() => ui.openTask(task)}>
                      {task.pinned && "📌 "}
                      {task.title}
                    </button>
                    {subs.length > 0 && (
                      <div className="mt-2.5">
                        <div className="mb-1 flex justify-between text-[11px] font-semibold text-muted">
                          <span>Progress</span>
                          <span>{Math.round((subDone / subs.length) * 100)}%</span>
                        </div>
                        <progress className="progress progress-primary h-1.5 w-full" value={subDone} max={subs.length} />
                      </div>
                    )}
                    <div className="mt-3 flex items-center gap-1.5">
                      {due && <span className={`badge badge-sm border-0 font-semibold ${DUE_TONES[due.tone]}`}>{due.label}</span>}
                      {/* tap-friendly move buttons (drag & drop is mouse-only) */}
                      <div className="ml-auto flex gap-1">
                        {idx > 0 && (
                          <button className="btn btn-ghost btn-xs btn-circle" onClick={() => move(task, ORDER[idx - 1])} aria-label={`Move to ${STATUSES[ORDER[idx - 1]].label}`}>
                            <Icon.left size={14} />
                          </button>
                        )}
                        {idx < 2 && (
                          <button className="btn btn-ghost btn-xs btn-circle" onClick={() => move(task, ORDER[idx + 1])} aria-label={`Move to ${STATUSES[ORDER[idx + 1]].label}`}>
                            <Icon.right size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
