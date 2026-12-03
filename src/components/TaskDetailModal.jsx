import { useState } from "react";
import { useApp } from "../context/AppContext";
import { CATEGORIES, LIMITS, PRIORITIES, STATUSES } from "../lib/constants";
import { dueInfo, DUE_TONES, formatDate, formatMinutes, formatTime, toDate } from "../lib/dates";
import Modal from "./Modal";
import CourseChip from "./CourseChip";
import { Icon } from "./Doodles";

const newId = () => Math.random().toString(36).slice(2, 10);

/** Full view of one task: status, notes, subtask checklist, focus time. */
export default function TaskDetailModal({ taskId, onClose }) {
  const { tasks, courseById, actions, ui, busy } = useApp();
  const [subText, setSubText] = useState("");
  const task = tasks.find((t) => t.id === taskId);
  if (!taskId) return null;
  if (!task) {
    // Task was deleted while open
    return null;
  }

  const course = courseById[task.courseId];
  const due = dueInfo(task);
  const dueDate = toDate(task.dueAt);
  const prio = PRIORITIES[task.priority] || PRIORITIES.medium;
  const cat = CATEGORIES[task.category] || CATEGORIES.assignment;
  const subs = task.subtasks || [];
  const subDone = subs.filter((s) => s.done).length;
  const pct = subs.length ? Math.round((subDone / subs.length) * 100) : 0;

  const setSubs = (next) => actions.update(task.id, { subtasks: next });
  const addSub = () => {
    const text = subText.trim();
    if (!text || subs.length >= LIMITS.subtasks) return;
    setSubs([...subs, { id: newId(), text: text.slice(0, LIMITS.subtaskText), done: false }]);
    setSubText("");
  };

  return (
    <Modal
      open
      onClose={onClose}
      wide
      title={<span className="flex items-center gap-2">{cat.emoji} {cat.label}</span>}
      footer={
        <>
          <button className="btn btn-ghost rounded-full text-error mr-auto" onClick={() => { onClose(); actions.remove(task); }}>
            <Icon.trash size={16} /> Delete
          </button>
          <button className="btn btn-soft btn-primary rounded-full" onClick={() => { onClose(); ui.focusOn(task); }}>
            <Icon.timer size={16} /> Focus
          </button>
          <button className="btn btn-primary rounded-full" onClick={() => { onClose(); ui.editTask(task); }}>
            <Icon.pencil size={16} /> Edit
          </button>
        </>
      }
    >
      <div className="grid gap-5">
        <div>
          <h2 className={`text-2xl font-semibold break-words ${task.completed ? "text-muted line-through decoration-blush-400" : ""}`}>
            {task.title}
          </h2>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            <CourseChip course={course} />
            <span className={`badge badge-sm border-0 font-semibold ${prio.chip}`}>{prio.label} priority</span>
            {due && <span className={`badge badge-sm border-0 font-semibold ${DUE_TONES[due.tone]}`}>{due.label}</span>}
            {task.pinned && <span className="badge badge-sm border-0 bg-lemon-50 font-semibold text-lemon-700">📌 Pinned</span>}
          </div>
        </div>

        {/* status switcher */}
        <div className="join w-full">
          {Object.entries(STATUSES).map(([k, s]) => (
            <button
              key={k}
              className={`btn join-item flex-1 gap-2 ${task.status === k ? "btn-neutral" : "btn-ghost border-base-300"}`}
              onClick={() => task.status !== k && actions.update(task.id, { status: k })}
              disabled={!!busy[task.id]}
              aria-pressed={task.status === k}
            >
              <span className={`h-2 w-2 rounded-full ${s.dot}`} /> {s.label}
            </button>
          ))}
        </div>

        <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
          <div className="rounded-2xl bg-base-200 p-3">
            <dt className="text-xs text-muted">Due</dt>
            <dd className="mt-0.5 font-semibold">
              {dueDate ? `${formatDate(dueDate, { weekday: "short", day: "numeric", month: "short" })}${task.allDay ? "" : `, ${formatTime(dueDate)}`}` : "No due date"}
            </dd>
          </div>
          <div className="rounded-2xl bg-base-200 p-3">
            <dt className="text-xs text-muted">Focus time</dt>
            <dd className="mt-0.5 font-semibold">{formatMinutes(task.focusMinutes || 0)}</dd>
          </div>
          <div className="col-span-2 rounded-2xl bg-base-200 p-3 sm:col-span-1">
            <dt className="text-xs text-muted">Added</dt>
            <dd className="mt-0.5 font-semibold">{toDate(task.createdAt) ? formatDate(toDate(task.createdAt)) : "just now"}</dd>
          </div>
        </dl>

        {task.description && (
          <div>
            <h4 className="mb-1 flex items-center gap-1.5 text-sm font-semibold"><Icon.note size={16} /> Notes</h4>
            <p className="rounded-2xl bg-lav-50 p-3 text-sm whitespace-pre-wrap">{task.description}</p>
          </div>
        )}

        <div>
          <div className="mb-2 flex items-center justify-between">
            <h4 className="flex items-center gap-1.5 text-sm font-semibold"><Icon.checklist size={16} /> Subtasks</h4>
            {subs.length > 0 && <span className="text-xs font-semibold text-muted">{subDone}/{subs.length} · {pct}%</span>}
          </div>
          {subs.length > 0 && <progress className="progress progress-primary mb-3 h-2 w-full" value={pct} max={100} />}
          <ul className="grid grid-cols-1 gap-1.5">
            {subs.map((s) => (
              <li key={s.id} className="flex items-center gap-2 rounded-xl px-1 py-0.5 hover:bg-base-200">
                <input
                  type="checkbox"
                  className="checkbox checkbox-primary checkbox-sm"
                  checked={s.done}
                  onChange={() => setSubs(subs.map((x) => (x.id === s.id ? { ...x, done: !x.done } : x)))}
                  aria-label={s.text}
                />
                <span className={`flex-1 text-sm ${s.done ? "text-muted line-through" : ""}`}>{s.text}</span>
                <button className="btn btn-ghost btn-xs btn-circle opacity-60 hover:opacity-100" onClick={() => setSubs(subs.filter((x) => x.id !== s.id))} aria-label={`Remove ${s.text}`}>
                  <Icon.x size={14} />
                </button>
              </li>
            ))}
          </ul>
          <div className="join mt-2 w-full">
            <input
              className="input input-sm join-item w-full"
              value={subText}
              onChange={(e) => setSubText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addSub()}
              placeholder="Add a step…"
              maxLength={LIMITS.subtaskText}
            />
            <button className="btn btn-sm join-item btn-soft btn-primary" onClick={addSub}><Icon.plus size={16} /></button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
