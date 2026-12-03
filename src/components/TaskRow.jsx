import { useApp } from "../context/AppContext";
import { CATEGORIES, PRIORITIES } from "../lib/constants";
import { dueInfo, DUE_TONES, formatMinutes } from "../lib/dates";
import BloomCheck from "./BloomCheck";
import CourseChip from "./CourseChip";
import { Icon } from "./Doodles";

const closeMenu = () => document.activeElement?.blur();

/** One task in a list – click to open the detail view. */
export default function TaskRow({ task, compact = false }) {
  const { courseById, busy, actions, ui } = useApp();
  const course = courseById[task.courseId];
  const due = dueInfo(task);
  const prio = PRIORITIES[task.priority] || PRIORITIES.medium;
  const cat = CATEGORIES[task.category] || CATEGORIES.assignment;
  const subDone = (task.subtasks || []).filter((s) => s.done).length;
  const subTotal = (task.subtasks || []).length;
  const isBusy = !!busy[task.id];

  return (
    <li
      className={`group/row relative flex min-w-0 animate-slide-in items-center gap-3 rounded-2xl border border-base-300 bg-base-100 transition hover:border-lav-100 hover:shadow-soft ${
        compact ? "p-2" : "p-3"
      } ${task.completed ? "opacity-70" : ""}`}
    >
      <BloomCheck
        checked={task.completed}
        onChange={() => actions.toggle(task)}
        disabled={isBusy}
        size={compact ? "sm" : "md"}
        label={task.completed ? `Mark "${task.title}" as not done` : `Mark "${task.title}" as done`}
      />

      <button className="min-w-0 flex-1 cursor-pointer text-left" onClick={() => ui.openTask(task)}>
        <p
          className={`truncate font-semibold ${compact ? "text-sm" : ""} ${
            task.completed ? "text-muted line-through decoration-blush-400 decoration-2" : ""
          }`}
        >
          {task.pinned && <span className="mr-1" title="Pinned">📌</span>}
          {task.title}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted">
          <CourseChip course={course} />
          {!compact && (
            <span className="inline-flex items-center gap-1">
              {cat.emoji} {cat.label}
            </span>
          )}
          {due && <span className={`badge badge-sm border-0 font-semibold ${DUE_TONES[due.tone]}`}>{due.label}</span>}
          {subTotal > 0 && (
            <span className="inline-flex items-center gap-1">
              <Icon.checklist size={14} /> {subDone}/{subTotal}
            </span>
          )}
          {!compact && task.focusMinutes > 0 && (
            <span className="inline-flex items-center gap-1">
              <Icon.timer size={14} /> {formatMinutes(task.focusMinutes)}
            </span>
          )}
          {!compact && task.status === "doing" && (
            <span className="badge badge-sm border-0 bg-peach-50 font-semibold text-peach-700">In progress</span>
          )}
        </div>
      </button>

      <span className={`h-2.5 w-2.5 flex-none rounded-full ${prio.dot}`} title={`${prio.label} priority`} />

      {!compact && (
        <div className="dropdown dropdown-end">
          <div tabIndex={0} role="button" className="btn btn-ghost btn-sm btn-circle" aria-label="Task options">
            <Icon.dots />
          </div>
          <ul tabIndex={0} className="dropdown-content menu z-30 mt-1 w-48 rounded-box bg-base-100 p-2 text-sm shadow-lift">
            <li>
              <button onClick={() => { closeMenu(); ui.editTask(task); }}><Icon.pencil size={16} /> Edit</button>
            </li>
            <li>
              <button onClick={() => { closeMenu(); actions.update(task.id, { pinned: !task.pinned }); }}>
                <Icon.pin size={16} /> {task.pinned ? "Unpin" : "Pin to top"}
              </button>
            </li>
            {!task.completed && task.status !== "doing" && (
              <li>
                <button onClick={() => { closeMenu(); actions.update(task.id, { status: "doing" }); }}>
                  <Icon.clock size={16} /> Mark in progress
                </button>
              </li>
            )}
            <li>
              <button onClick={() => { closeMenu(); ui.focusOn(task); }}><Icon.timer size={16} /> Focus on this</button>
            </li>
            <li>
              <button className="text-error" onClick={() => { closeMenu(); actions.remove(task); }}>
                <Icon.trash size={16} /> Delete
              </button>
            </li>
          </ul>
        </div>
      )}
      {isBusy && <span className="loading loading-spinner loading-xs absolute -top-1.5 -right-1.5 text-primary" />}
    </li>
  );
}
