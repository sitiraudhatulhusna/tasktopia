import { useMemo, useState } from "react";
import { useApp } from "../context/AppContext";
import { CATEGORIES, PRIORITY_RANK } from "../lib/constants";
import { addDays, isSameDay, startOfDay, toDate } from "../lib/dates";
import TaskRow from "../components/TaskRow";
import BoardView from "../components/BoardView";
import EmptyState from "../components/EmptyState";
import { Icon } from "../components/Doodles";

const STATUS_TABS = [
  ["open", "To do"],
  ["doing", "In progress"],
  ["done", "Done"],
  ["all", "All"],
];

/** Group open tasks by when they're due. */
function groupByDue(list) {
  const now = new Date();
  const today = startOfDay(now);
  const tomorrow = addDays(today, 1);
  const weekEnd = addDays(today, 7);
  const groups = { Overdue: [], Today: [], Tomorrow: [], "Next 7 days": [], Later: [], "No due date": [], Completed: [] };
  for (const t of list) {
    const d = toDate(t.dueAt);
    if (t.completed) groups.Completed.push(t);
    else if (!d) groups["No due date"].push(t);
    else if (d < now) groups.Overdue.push(t);
    else if (isSameDay(d, today)) groups.Today.push(t);
    else if (isSameDay(d, tomorrow)) groups.Tomorrow.push(t);
    else if (d < weekEnd) groups["Next 7 days"].push(t);
    else groups.Later.push(t);
  }
  return Object.entries(groups).filter(([, l]) => l.length);
}

export default function TasksView() {
  const { tasks, courses, ui } = useApp();
  const { courseId, search } = ui.taskFilters;
  const setFilter = (patch) => ui.setTaskFilters((f) => ({ ...f, ...patch }));

  const [layout, setLayout] = useState("list");
  const [status, setStatus] = useState("open");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("due");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      if (courseId === "none" ? t.courseId : courseId !== "all" && t.courseId !== courseId) return false;
      if (category !== "all" && t.category !== category) return false;
      if (q && !`${t.title} ${t.description || ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tasks, courseId, category, search]);

  const listed = useMemo(() => {
    const byStatus = filtered.filter((t) =>
      status === "all" ? true : status === "open" ? !t.completed : status === "done" ? t.completed : t.status === "doing"
    );
    const dueMs = (t) => toDate(t.dueAt)?.getTime() ?? Infinity;
    const sorted = [...byStatus].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      if (sort === "priority") return (PRIORITY_RANK[a.priority] ?? 1) - (PRIORITY_RANK[b.priority] ?? 1) || dueMs(a) - dueMs(b);
      if (sort === "newest") return (toDate(b.createdAt)?.getTime() ?? Infinity) - (toDate(a.createdAt)?.getTime() ?? Infinity);
      return dueMs(a) - dueMs(b);
    });
    return sorted;
  }, [filtered, status, sort]);

  const counts = {
    open: filtered.filter((t) => !t.completed).length,
    doing: filtered.filter((t) => t.status === "doing").length,
    done: filtered.filter((t) => t.completed).length,
    all: filtered.length,
  };

  const activeCourse = courses.find((c) => c.id === courseId);

  return (
    <div className="grid grid-cols-1 gap-5">
      {/* toolbar */}
      <div className="card-soft grid gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <label className="input w-full rounded-full sm:w-auto sm:max-w-xs sm:flex-1">
            <Icon.search size={18} className="text-muted" />
            <input type="search" value={search} onChange={(e) => setFilter({ search: e.target.value })} placeholder="Search tasks…" aria-label="Search tasks" />
          </label>
          <select className="select w-auto rounded-full" value={courseId} onChange={(e) => setFilter({ courseId: e.target.value })} aria-label="Filter by course">
            <option value="all">All courses</option>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.code || c.name}</option>)}
            <option value="none">No course</option>
          </select>
          <select className="select w-auto rounded-full" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by type">
            <option value="all">All types</option>
            {Object.entries(CATEGORIES).map(([k, c]) => <option key={k} value={k}>{c.emoji} {c.label}</option>)}
          </select>
          {layout === "list" && (
            <select className="select w-auto rounded-full" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
              <option value="due">Sort: Due date</option>
              <option value="priority">Sort: Priority</option>
              <option value="newest">Sort: Newest</option>
            </select>
          )}
          <div className="join ml-auto">
            <button className={`btn join-item btn-sm gap-1.5 ${layout === "list" ? "btn-primary" : "btn-ghost border-base-300"}`} onClick={() => setLayout("list")} aria-pressed={layout === "list"}>
              <Icon.list size={16} /> List
            </button>
            <button className={`btn join-item btn-sm gap-1.5 ${layout === "board" ? "btn-primary" : "btn-ghost border-base-300"}`} onClick={() => setLayout("board")} aria-pressed={layout === "board"}>
              <Icon.board size={16} /> Board
            </button>
          </div>
        </div>

        {layout === "list" && (
          <div role="tablist" className="tabs tabs-box w-fit max-w-full flex-nowrap overflow-x-auto rounded-full bg-base-200 p-1">
            {STATUS_TABS.map(([id, label]) => (
              <button
                key={id}
                role="tab"
                aria-selected={status === id}
                onClick={() => setStatus(id)}
                className={`tab rounded-full px-4 text-sm font-semibold whitespace-nowrap ${status === id ? "tab-active bg-base-100 text-primary shadow-soft" : "text-muted"}`}
              >
                {label} <span className="ml-1.5 text-xs opacity-70">{counts[id]}</span>
              </button>
            ))}
          </div>
        )}

        {(activeCourse || courseId === "none" || search) && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted">Showing:</span>
            {activeCourse && <span className="badge border-0 bg-lav-50 text-lav-700">{activeCourse.name}</span>}
            {courseId === "none" && <span className="badge border-0 bg-base-200">No course</span>}
            {search && <span className="badge border-0 bg-base-200">“{search}”</span>}
            <button className="link text-xs text-primary" onClick={() => setFilter({ courseId: "all", search: "" })}>Clear filters</button>
          </div>
        )}
      </div>

      {layout === "board" ? (
        <BoardView tasks={filtered} />
      ) : listed.length === 0 ? (
        <div className="card-soft">
          <EmptyState
            title={tasks.length === 0 ? "No tasks yet" : status === "done" ? "Nothing completed yet" : "Nothing here"}
            text={tasks.length === 0 ? "Add your assignments, labs and exams to get organised." : "Try another filter, or add a new task."}
            action={<button className="btn btn-primary rounded-full" onClick={() => ui.newTask({ courseId: activeCourse?.id })}><Icon.plus size={18} /> New task</button>}
          />
        </div>
      ) : sort === "due" ? (
        <div className="grid gap-6">
          {groupByDue(listed).map(([group, list]) => (
            <section key={group}>
              <h3 className={`mb-2 flex items-center gap-2 px-1 text-sm font-bold tracking-wider uppercase ${group === "Overdue" ? "text-coral-700" : "text-muted"}`}>
                {group} <span className="badge badge-sm border-0 bg-base-100">{list.length}</span>
              </h3>
              <ul className="grid grid-cols-1 gap-2">
                {list.map((t) => <TaskRow key={t.id} task={t} />)}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-2">
          {listed.map((t) => <TaskRow key={t.id} task={t} />)}
        </ul>
      )}
    </div>
  );
}
