import { useEffect, useState } from "react";
import { useApp } from "../context/AppContext";
import { COURSE_COLORS, LIMITS } from "../lib/constants";
import Modal from "./Modal";
import { Icon } from "./Doodles";

/** Create or edit a course. `form` = { course } to edit, {} to create. */
export default function CourseFormModal({ form, onClose }) {
  const { actions } = useApp();
  const editing = !!form?.course;
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [color, setColor] = useState("lav");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!form) return;
    setName(form.course?.name || "");
    setCode(form.course?.code || "");
    setColor(form.course?.color || Object.keys(COURSE_COLORS)[Math.floor(Math.random() * 8)]);
    setError("");
    setSaving(false);
  }, [form]);

  if (!form) return null;

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return setError("Please enter a course name.");
    setSaving(true);
    const payload = { name: name.trim(), code: code.trim(), color };
    const ok = editing ? await actions.editCourse(form.course.id, payload) : await actions.createCourse(payload);
    setSaving(false);
    if (ok) onClose();
  };

  const c = COURSE_COLORS[color];
  return (
    <Modal
      open
      onClose={onClose}
      title={editing ? "Edit course" : "Add a course 📚"}
      footer={
        <>
          <button type="button" className="btn btn-ghost rounded-full" onClick={onClose}>Cancel</button>
          <button form="course-form" className="btn btn-primary rounded-full px-6" disabled={saving}>
            {saving ? <span className="loading loading-dots loading-sm" /> : editing ? "Save" : "Add course"}
          </button>
        </>
      }
    >
      <form id="course-form" onSubmit={submit} className="grid gap-4">
        {/* live preview */}
        <div className={`flex items-center gap-3 rounded-2xl p-4 ${c.soft}`}>
          <span className={`grid h-11 w-11 place-items-center rounded-xl text-white ${c.dot}`}><Icon.book /></span>
          <div className="min-w-0">
            <p className={`text-xs font-bold tracking-wide uppercase ${c.text}`}>{code || "CODE"}</p>
            <p className="truncate font-semibold">{name || "Course name"}</p>
          </div>
        </div>
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold">Course name</span>
          <input className="input w-full" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Web Application Development" maxLength={LIMITS.courseName} autoFocus />
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold">Course code <span className="font-normal text-muted">(optional)</span></span>
          <input className="input w-full uppercase" value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. SSE3308" maxLength={LIMITS.courseCode} />
        </label>
        <div className="grid gap-1.5">
          <span className="text-sm font-semibold">Colour</span>
          <div className="flex flex-wrap gap-2">
            {Object.entries(COURSE_COLORS).map(([k, v]) => (
              <button
                type="button"
                key={k}
                onClick={() => setColor(k)}
                className={`h-9 w-9 rounded-full ${v.dot} ring-offset-2 transition hover:scale-110 ${color === k ? "ring-2 ring-ink" : ""}`}
                aria-label={v.name}
                aria-pressed={color === k}
              />
            ))}
          </div>
        </div>
        {error && <div role="alert" className="alert alert-error alert-soft text-sm">{error}</div>}
      </form>
    </Modal>
  );
}
