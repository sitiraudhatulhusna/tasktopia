import { useApp } from "../context/AppContext";
import { colorOf } from "../lib/constants";
import { dueInfo, DUE_TONES } from "../lib/dates";
import EmptyState from "../components/EmptyState";
import { Icon } from "../components/Doodles";

const closeMenu = () => document.activeElement?.blur();

export default function CoursesView() {
  const { stats, tasks, actions, ui } = useApp();
  const unlinked = tasks.filter((t) => !t.courseId);

  if (stats.courseStats.length === 0) {
    return (
      <div className="card-soft">
        <EmptyState
          title="Add your courses"
          text="Group your tasks by course to see progress and deadlines for each subject this semester."
          action={<button className="btn btn-primary rounded-full" onClick={ui.newCourse}><Icon.plus size={18} /> Add a course</button>}
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {stats.courseStats.length} course{stats.courseStats.length > 1 ? "s" : ""} this semester
          {unlinked.length > 0 && (
            <>
              {" · "}
              <button className="link text-primary" onClick={() => ui.go("tasks", { courseId: "none" })}>
                {unlinked.length} task{unlinked.length > 1 ? "s" : ""} without a course
              </button>
            </>
          )}
        </p>
        <button className="btn btn-primary rounded-full" onClick={ui.newCourse}><Icon.plus size={18} /> Add course</button>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
        {stats.courseStats.map(({ course, total, done, pct, next }) => {
          const c = colorOf(course);
          const due = next && dueInfo(next);
          return (
            <article key={course.id} className="card-soft overflow-hidden transition hover:-translate-y-1 hover:shadow-lift">
              <div className={`relative h-20 ${c.soft}`}>
                <span className={`absolute -right-6 -bottom-10 h-28 w-28 rounded-full opacity-30 ${c.dot}`} />
                <span className={`absolute right-16 -top-6 h-14 w-14 rounded-full opacity-20 ${c.dot}`} />
                <div className="dropdown dropdown-end absolute top-3 right-3">
                  <div tabIndex={0} role="button" className="btn btn-ghost btn-sm btn-circle bg-base-100/60" aria-label="Course options"><Icon.dots /></div>
                  <ul tabIndex={0} className="dropdown-content menu z-30 mt-1 w-40 rounded-box bg-base-100 p-2 text-sm shadow-lift">
                    <li><button onClick={() => { closeMenu(); ui.editCourse(course); }}><Icon.pencil size={16} /> Edit</button></li>
                    <li><button className="text-error" onClick={() => { closeMenu(); actions.removeCourse(course); }}><Icon.trash size={16} /> Delete</button></li>
                  </ul>
                </div>
              </div>
              <div className="relative -mt-7 px-5 pb-5">
                <span className={`grid h-14 w-14 place-items-center rounded-2xl text-white shadow-soft ring-4 ring-base-100 ${c.dot}`}><Icon.book size={24} /></span>
                <p className={`mt-3 text-xs font-bold tracking-wider uppercase ${c.text}`}>{course.code || "Course"}</p>
                <h3 className="truncate text-lg font-semibold">{course.name}</h3>

                <div className="mt-4 flex items-center gap-4">
                  <div
                    className={`radial-progress flex-none bg-base-200 text-sm font-bold ${c.text}`}
                    style={{ "--value": pct, "--size": "4rem", "--thickness": "0.45rem" }}
                    role="progressbar"
                    aria-valuenow={pct}
                  >
                    {pct}%
                  </div>
                  <div className="grid flex-1 grid-cols-2 gap-2 text-center text-sm">
                    <div className="rounded-xl bg-base-200 p-2"><p className="font-bold">{total - done}</p><p className="text-[11px] text-muted">open</p></div>
                    <div className="rounded-xl bg-base-200 p-2"><p className="font-bold">{done}</p><p className="text-[11px] text-muted">done</p></div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 text-sm">
                  {next ? (
                    <span className="min-w-0 truncate text-muted">Next: <span className="font-medium text-ink">{next.title}</span></span>
                  ) : (
                    <span className="text-muted">No upcoming deadlines</span>
                  )}
                  {due && <span className={`badge badge-sm flex-none border-0 font-semibold ${DUE_TONES[due.tone]}`}>{due.label}</span>}
                </div>

                <div className="mt-4 flex gap-2">
                  <button className="btn btn-soft btn-primary btn-sm flex-1 rounded-full" onClick={() => ui.go("tasks", { courseId: course.id })}>View tasks</button>
                  <button className="btn btn-ghost btn-sm rounded-full" onClick={() => ui.newTask({ courseId: course.id })}><Icon.plus size={16} /> Task</button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
