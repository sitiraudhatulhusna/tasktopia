import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../supabase";
import * as api from "../lib/api";
import { functionErrorMessage } from "../lib/errors";
import { computeStats } from "../lib/stats";
import { DEFAULT_PREFS, STUDY_TIPS } from "../lib/constants";
import { formatDate } from "../lib/dates";
import { AppContext } from "../context/AppContext";
import useUserData from "../hooks/useUserData";
import useLocalStorage from "../hooks/useLocalStorage";
import useFocusTimer from "../hooks/useFocusTimer";
import useIdleLogout from "../hooks/useIdleLogout";
import { useToast } from "../components/Toast";
import Logo from "../components/Logo";
import NotificationsBell from "../components/NotificationsBell";
import ThemeToggle from "../components/ThemeToggle";
import TaskFormModal from "../components/TaskFormModal";
import TaskDetailModal from "../components/TaskDetailModal";
import CourseFormModal from "../components/CourseFormModal";
import ConfirmModal from "../components/ConfirmModal";
import { Taskie, Icon } from "../components/Doodles";
import HomeView from "../views/HomeView";
import TasksView from "../views/TasksView";
import CalendarView from "../views/CalendarView";
import FocusView from "../views/FocusView";
import CoursesView from "../views/CoursesView";
import ProfileView from "../views/ProfileView";

const NAV = [
  { id: "home", label: "Dashboard", icon: Icon.home },
  { id: "tasks", label: "My Tasks", icon: Icon.list },
  { id: "calendar", label: "Calendar", icon: Icon.calendar },
  { id: "focus", label: "Focus Timer", icon: Icon.timer },
  { id: "courses", label: "Courses", icon: Icon.book },
  { id: "profile", label: "Profile", icon: Icon.user },
];

const TITLES = {
  home: "Dashboard",
  tasks: "My Tasks",
  calendar: "Calendar",
  focus: "Focus Timer",
  courses: "Courses",
  profile: "Profile",
};


export default function Dashboard({ user }) {
  const toast = useToast();
  const { tasks: rawTasks, courses, sessions, loading, error, reload } = useUserData(user.uid);
  const [prefs, setPrefs] = useLocalStorage("tasktopia-prefs", DEFAULT_PREFS);

  const [view, setView] = useState("home");
  const [taskFilters, setTaskFilters] = useState({ courseId: "all", search: "" });
  const [busy, setBusy] = useState({});
  const [overrides, setOverrides] = useState({}); // optimistic UI: { [taskId]: { patch, keys, token } }
  const [taskForm, setTaskForm] = useState(null);
  const [detailId, setDetailId] = useState(null);
  const [courseForm, setCourseForm] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const name = user.displayName || user.email.split("@")[0];

  /* ───── merge optimistic changes on top of live Supabase data ───── */
  const tasks = useMemo(
    () => rawTasks.map((t) => (overrides[t.id] ? { ...t, ...overrides[t.id].patch } : t)),
    [rawTasks, overrides]
  );

  // Once the database shows the same values, drop the optimistic patch.
  useEffect(() => {
    setOverrides((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const t of rawTasks) {
        const o = next[t.id];
        if (o && o.keys.length && o.keys.every((k) => JSON.stringify(t[k]) === JSON.stringify(o.patch[k]))) {
          delete next[t.id];
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [rawTasks]);

  const courseById = useMemo(() => Object.fromEntries(courses.map((c) => [c.id, c])), [courses]);
  const stats = useMemo(() => computeStats(tasks, sessions, courses, prefs.dailyGoal), [tasks, sessions, courses, prefs.dailyGoal]);

  const markBusy = (id, on) =>
    setBusy((b) => {
      const n = { ...b };
      if (on) n[id] = true;
      else delete n[id];
      return n;
    });

  const dropOverride = (id, token) =>
    setOverrides((o) => {
      if (!o[id] || (token && o[id].token !== token)) return o;
      const n = { ...o };
      delete n[id];
      return n;
    });

  /** Run an Edge Function call with a toast for success / failure. */
  const run = async (fn, payload, { success, silent } = {}) => {
    try {
      const res = await fn(payload);
      if (!silent) toast(success || res?.message || "Done!");
      reload(); // backup to Realtime so the screen is always up to date
      return true;
    } catch (err) {
      toast(functionErrorMessage(err), "error");
      return false;
    }
  };

  /* ───────────────────────── ACTIONS (all writes → Edge Functions) ───────────────────────── */
  const actions = {
    create: (payload) => run(api.createTask, payload, { success: "Task added! 🌱" }),

    toggle: async (task) => {
      const completed = !task.completed;
      const token = Math.random();
      setOverrides((o) => ({
        ...o,
        [task.id]: {
          token,
          keys: ["completed"],
          patch: { completed, status: completed ? "done" : "todo", completedAt: completed ? new Date() : null },
        },
      }));
      markBusy(task.id, true);
      const ok = await run(api.toggleTask, { taskId: task.id }, { success: completed ? "Bloomed! Task complete 🌸" : "Moved back to to-do", silent: false });
      markBusy(task.id, false);
      if (!ok) dropOverride(task.id, token);
      else setTimeout(() => dropOverride(task.id, token), 2500);
    },

    update: async (taskId, changes, { silent = false } = {}) => {
      const patch = { ...changes };
      if ("dueAt" in changes) patch.dueAt = changes.dueAt === null ? null : new Date(changes.dueAt);
      if (changes.status) {
        patch.completed = changes.status === "done";
        patch.completedAt = patch.completed ? new Date() : null;
      }
      const keys = Object.keys(changes).filter((k) => !["dueAt", "subtasks", "title", "description"].includes(k));
      const token = Math.random();
      setOverrides((o) => ({ ...o, [taskId]: { token, keys, patch: { ...(o[taskId]?.patch || {}), ...patch } } }));
      markBusy(taskId, true);
      const isQuiet = silent || "subtasks" in changes && Object.keys(changes).length === 1;
      const ok = await run(api.editTask, { taskId, ...changes }, { silent: isQuiet });
      markBusy(taskId, false);
      if (!ok) dropOverride(taskId, token);
      else setTimeout(() => dropOverride(taskId, token), 2500);
      return ok;
    },

    remove: (task) =>
      setConfirm({
        title: "Delete this task?",
        message: `"${task.title}" will be removed for good.`,
        onConfirm: async () => {
          markBusy(task.id, true);
          await run(api.deleteTask, { taskId: task.id });
          markBusy(task.id, false);
        },
      }),

    createCourse: (payload) => run(api.createCourse, payload, { success: "Course added! 📚" }),
    editCourse: (courseId, payload) => run(api.editCourse, { courseId, ...payload }),
    removeCourse: (course) =>
      setConfirm({
        title: "Delete this course?",
        message: `"${course.name}" will be removed. Its tasks stay, just without a course.`,
        onConfirm: () => run(api.deleteCourse, { courseId: course.id }),
      }),

    logFocus: (minutes, taskId) => run(api.logFocusSession, taskId ? { minutes, taskId } : { minutes }, { success: `Focus session done! +${minutes} min 🎉` }),
  };

  const timer = useFocusTimer(prefs, (minutes, taskId) => actions.logFocus(minutes, taskId));

  /* ───────────────────────── UI helpers ───────────────────────── */
  const go = useCallback((v, opts = {}) => {
    if (opts.courseId !== undefined || opts.search !== undefined) {
      setTaskFilters((f) => ({ ...f, ...opts }));
    }
    setView(v);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const ui = {
    go,
    taskFilters,
    setTaskFilters,
    openTask: (task) => setDetailId(task.id),
    editTask: (task) => setTaskForm({ task }),
    newTask: (prefill = {}) => setTaskForm({ prefill }),
    newCourse: () => setCourseForm({}),
    editCourse: (course) => setCourseForm({ course }),
    focusOn: (task) => {
      timer.setTaskId(task.id);
      go("focus");
    },
  };

  const logout = async () => {
    await supabase.auth.signOut();
    toast("Logged out. See you soon! 👋", "info");
  };

  // Security: sign out after 30 minutes of no activity (not while the focus timer runs)
  useIdleLogout(
    async () => {
      await supabase.auth.signOut();
      toast("You were logged out after 30 minutes of inactivity 🔒", "info");
    },
    { minutes: 30, paused: timer.running }
  );

  const ctx = { user, name, tasks, courses, sessions, courseById, stats, prefs, setPrefs, busy, actions, ui, timer, logout };

  const timerLabel = `${String(Math.floor(timer.remaining / 60)).padStart(2, "0")}:${String(timer.remaining % 60).padStart(2, "0")}`;
  const tip = STUDY_TIPS[new Date().getDate() % STUDY_TIPS.length];

  return (
    <AppContext.Provider value={ctx}>
      <div className="min-h-screen lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
        {/* ───────── SIDEBAR (desktop) ───────── */}
        <aside className="sticky top-0 hidden h-screen flex-col gap-6 border-r border-base-300 bg-base-100 px-4 py-6 lg:flex">
          <div className="px-2">
            <Logo />
          </div>
          <ul className="menu w-full gap-1 p-0 font-semibold">
            {NAV.map((n) => (
              <li key={n.id}>
                <button
                  onClick={() => go(n.id)}
                  className={`gap-3 rounded-2xl px-4 py-3 ${view === n.id ? "menu-active bg-primary text-primary-content shadow-soft" : "text-muted hover:bg-lav-50 hover:text-ink"}`}
                >
                  <n.icon />
                  {n.label}
                  {n.id === "tasks" && stats.open.length > 0 && (
                    <span className={`badge badge-sm ml-auto border-0 ${view === n.id ? "bg-white/25 text-white" : "bg-lav-100 text-lav-700"}`}>{stats.open.length}</span>
                  )}
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-auto rounded-3xl bg-gradient-to-br from-lav-50 to-blush-50 p-4">
            <Taskie size={56} className="animate-float" />
            <p className="mt-2 text-xs font-bold tracking-wider text-primary uppercase">Study tip</p>
            <p className="mt-1 text-sm leading-snug">{tip}</p>
            <button className="btn btn-primary btn-sm mt-3 w-full rounded-full" onClick={() => go("focus")}>
              <Icon.timer size={16} /> Start focusing
            </button>
          </div>
          <button className="btn btn-ghost justify-start gap-3 rounded-2xl text-muted" onClick={logout}>
            <Icon.logout /> Logout
          </button>
        </aside>

        {/* ───────── MAIN COLUMN ───────── */}
        <div className="min-w-0">
          <header className="sticky top-0 z-30 flex items-center gap-3 bg-base-200/85 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
            <div className="lg:hidden">
              <Logo compact />
            </div>
            <div className="hidden min-w-0 lg:block">
              <h1 className="truncate text-2xl font-semibold">{TITLES[view]}</h1>
              <p className="text-xs text-muted">{formatDate(new Date(), { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
            </div>

            <form
              className="ml-auto hidden md:block"
              onSubmit={(e) => {
                e.preventDefault();
                go("tasks", { search: new FormData(e.currentTarget).get("q")?.toString() || "" });
              }}
            >
              <label className="input w-56 rounded-full border-0 bg-base-100 shadow-soft xl:w-72">
                <Icon.search size={18} className="text-muted" />
                <input name="q" type="search" placeholder="Search tasks…" aria-label="Search tasks" />
              </label>
            </form>

            <div className="ml-auto flex items-center gap-1 md:ml-0">
              {(timer.running || timer.remaining < timer.total) && view !== "focus" && (
                <button className="btn btn-sm gap-1.5 rounded-full border-0 bg-lav-100 font-mono text-lav-700" onClick={() => go("focus")} title="Focus timer">
                  <Icon.timer size={16} /> {timerLabel}
                </button>
              )}
              <ThemeToggle />
              <NotificationsBell />
              <button className="btn btn-primary hidden rounded-full sm:inline-flex" onClick={() => ui.newTask()}>
                <Icon.plus size={18} /> New task
              </button>
              <div className="dropdown dropdown-end">
                <div tabIndex={0} role="button" className="avatar avatar-placeholder cursor-pointer" aria-label="Account menu">
                  <div className="w-10 rounded-full bg-gradient-to-br from-blush-400 to-lav-500 text-white ring-2 ring-base-100">
                    <span className="font-bold">{name.charAt(0).toUpperCase()}</span>
                  </div>
                </div>
                <ul tabIndex={0} className="dropdown-content menu z-40 mt-2 w-56 rounded-box bg-base-100 p-2 shadow-lift">
                  <li className="menu-title truncate normal-case">{user.email}</li>
                  <li><button onClick={() => { document.activeElement?.blur(); go("profile"); }}><Icon.user size={16} /> Profile</button></li>
                  <li><button onClick={() => { document.activeElement?.blur(); go("courses"); }}><Icon.book size={16} /> Courses</button></li>
                  <li><button onClick={logout}><Icon.logout size={16} /> Logout</button></li>
                </ul>
              </div>
            </div>
          </header>

          <main className="px-4 pt-2 pb-28 sm:px-6 lg:px-8 lg:pb-10">
            <h1 className="mb-4 text-2xl font-semibold lg:hidden">{TITLES[view]}</h1>
            {error && <div role="alert" className="alert alert-error alert-soft mb-4">{error}</div>}
            {loading ? (
              <div className="grid gap-4">
                <div className="skeleton h-44 w-full rounded-3xl" />
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                  {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-28 rounded-3xl" />)}
                </div>
                <div className="skeleton h-64 w-full rounded-3xl" />
              </div>
            ) : (
              <div key={view} className="animate-slide-in">
                {view === "home" && <HomeView />}
                {view === "tasks" && <TasksView />}
                {view === "calendar" && <CalendarView />}
                {view === "focus" && <FocusView />}
                {view === "courses" && <CoursesView />}
                {view === "profile" && <ProfileView />}
              </div>
            )}
          </main>
        </div>

        {/* ───────── DOCK (phones & tablets) ───────── */}
        <nav className="dock dock-md inset-x-3 bottom-3 z-40 w-auto rounded-3xl border border-base-300 bg-base-100 shadow-lift lg:hidden">
          {[NAV[0], NAV[1]].map((n) => (
            <button key={n.id} className={view === n.id ? "dock-active text-primary" : "text-muted"} onClick={() => go(n.id)}>
              <n.icon />
              <span className="dock-label">{n.id === "home" ? "Home" : "Tasks"}</span>
            </button>
          ))}
          <button onClick={() => ui.newTask()} aria-label="New task">
            <span className="-mt-7 grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-content shadow-lift ring-4 ring-base-200">
              <Icon.plus size={26} />
            </span>
          </button>
          {[NAV[2], NAV[3]].map((n) => (
            <button key={n.id} className={view === n.id ? "dock-active text-primary" : "text-muted"} onClick={() => go(n.id)}>
              <n.icon />
              <span className="dock-label">{n.id === "calendar" ? "Calendar" : "Focus"}</span>
            </button>
          ))}
        </nav>

        <TaskFormModal form={taskForm} onClose={() => setTaskForm(null)} />
        <TaskDetailModal taskId={detailId} onClose={() => setDetailId(null)} />
        <CourseFormModal form={courseForm} onClose={() => setCourseForm(null)} />
        <ConfirmModal confirm={confirm} onClose={() => setConfirm(null)} />
      </div>
    </AppContext.Provider>
  );
}
