import { useEffect, useState } from "react";
import { useApp } from "../context/AppContext";
import { CATEGORIES, LIMITS, PRIORITIES, STATUSES } from "../lib/constants";
import { addDays, combineDue, toDate, toDateInput, toTimeInput } from "../lib/dates";
import Modal from "./Modal";
import { Icon } from "./Doodles";

const newId = () => Math.random().toString(36).slice(2, 10);

/** Create or edit a task. `form` = { task } to edit or { prefill } to create. */
export default function TaskFormModal({ form, onClose }) {
  const { courses, actions, ui } = useApp();
  const editing = !!form?.task;
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [courseId, setCourseId] = useState("");
  const [category, setCategory] = useState("assignment");
  const [priority, setPriority] = useState("medium");
  const [status, setStatus] = useState("todo");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [subtasks, setSubtasks] = useState([]);
  const [subText, setSubText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!form) return;
    const t = form.task;
    const p = form.prefill || {};
    const due = toDate(t?.dueAt);
    setTitle(t?.title || "");
    setDescription(t?.description || "");
    setCourseId(t?.courseId || p.courseId || "");
    setCategory(t?.category || p.category || "assignment");
    setPriority(t?.priority || "medium");
    setStatus(t?.status || "todo");
    setDate(due ? toDateInput(due) : p.date ? toDateInput(p.date) : "");
    setTime(due && !t.allDay ? toTimeInput(due) : "");
    setSubtasks(t?.subtasks || []);
    setSubText("");
    setError("");
    setSaving(false);
  }, [form]);

  if (!form) return null;

  const quickDates = [
    ["Today", new Date()],
    ["Tomorrow", addDays(new Date(), 1)],
    ["Next week", addDays(new Date(), 7)],
  ];

  const addSub = () => {
    const text = subText.trim();
    if (!text) return;
    if (subtasks.length >= LIMITS.subtasks) return setError(`Up to ${LIMITS.subtasks} subtasks.`);
    setSubtasks((s) => [...s, { id: newId(), text: text.slice(0, LIMITS.subtaskText), done: false }]);
    setSubText("");
  };

  const submit = async (e) => {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) return setError("Give your task a name.");
    if (clean.length > LIMITS.title) return setError(`Title can be up to ${LIMITS.title} characters.`);
    if (description.length > LIMITS.description) return setError(`Notes can be up to ${LIMITS.description} characters.`);

    const { dueAt, allDay } = combineDue(date, time);
    const payload = { title: clean, description: description.trim(), courseId: courseId || null, category, priority, dueAt, allDay, subtasks };
    setSaving(true);
    setError("");
    const ok = editing ? await actions.update(form.task.id, { ...payload, status }) : await actions.create(payload);
    setSaving(false);
    if (ok) onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      wide
      title={editing ? "Edit task" : "New task ✨"}
      footer={
        <>
          <button type="button" className="btn btn-ghost rounded-full" onClick={onClose}>Cancel</button>
          <button form="task-form" className="btn btn-primary rounded-full px-6" disabled={saving}>
            {saving ? <span className="loading loading-dots loading-sm" /> : editing ? "Save changes" : "Add task"}
          </button>
        </>
      }
    >
      <form id="task-form" onSubmit={submit} className="grid gap-4">
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold">Title</span>
          <input
            className="input w-full"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Submit Lab 3 report"
            maxLength={LIMITS.title + 10}
            autoFocus
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5">
            <span className="flex items-center justify-between text-sm font-semibold">
              Course
              <button type="button" className="link text-xs font-medium text-primary no-underline" onClick={() => { onClose(); ui.newCourse(); }}>
                + new course
              </button>
            </span>
            <select className="select w-full" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              <option value="">No course</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.code ? `${c.code} – ${c.name}` : c.name}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-1.5">
            <span className="text-sm font-semibold">Type</span>
            <select className="select w-full" value={category} onChange={(e) => setCategory(e.target.value)}>
              {Object.entries(CATEGORIES).map(([k, c]) => (
                <option key={k} value={k}>{c.emoji} {c.label}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid gap-1.5">
          <span className="text-sm font-semibold">Due date</span>
          <div className="flex flex-wrap gap-2">
            {quickDates.map(([label, d]) => (
              <button
                type="button"
                key={label}
                onClick={() => setDate(toDateInput(d))}
                className={`btn btn-sm rounded-full ${date === toDateInput(d) ? "btn-primary" : "btn-soft btn-primary"}`}
              >
                {label}
              </button>
            ))}
            <button type="button" onClick={() => { setDate(""); setTime(""); }} className={`btn btn-sm rounded-full ${!date ? "btn-neutral" : "btn-ghost"}`}>
              No date
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input type="date" className="input w-full" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Due date" />
            <input type="time" className="input w-full" value={time} onChange={(e) => setTime(e.target.value)} disabled={!date} aria-label="Due time (optional)" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <span className="text-sm font-semibold">Priority</span>
            <div className="join w-full">
              {Object.entries(PRIORITIES).map(([k, p]) => (
                <button
                  type="button"
                  key={k}
                  onClick={() => setPriority(k)}
                  className={`btn join-item btn-sm flex-1 gap-1.5 ${priority === k ? "btn-neutral" : "btn-ghost border-base-300"}`}
                  aria-pressed={priority === k}
                >
                  <span className={`h-2 w-2 rounded-full ${p.dot}`} /> {p.label}
                </button>
              ))}
            </div>
          </div>
          {editing && (
            <div className="grid gap-1.5">
              <span className="text-sm font-semibold">Status</span>
              <div className="join w-full">
                {Object.entries(STATUSES).map(([k, s]) => (
                  <button
                    type="button"
                    key={k}
                    onClick={() => setStatus(k)}
                    className={`btn join-item btn-sm flex-1 ${status === k ? "btn-neutral" : "btn-ghost border-base-300"}`}
                    aria-pressed={status === k}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <label className="grid gap-1.5">
          <span className="flex justify-between text-sm font-semibold">
            Notes <span className="font-normal text-muted">{description.length}/{LIMITS.description}</span>
          </span>
          <textarea
            className="textarea min-h-20 w-full"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Lecturer's instructions, links, page numbers…"
          />
        </label>

        <div className="grid gap-2">
          <span className="text-sm font-semibold">Subtasks <span className="font-normal text-muted">– break it into small steps</span></span>
          {subtasks.length > 0 && (
            <ul className="grid grid-cols-1 gap-1.5">
              {subtasks.map((s) => (
                <li key={s.id} className="flex items-center gap-2 rounded-xl bg-base-200 px-3 py-1.5 text-sm">
                  <span className={`flex-1 ${s.done ? "text-muted line-through" : ""}`}>{s.text}</span>
                  <button type="button" className="btn btn-ghost btn-xs btn-circle" onClick={() => setSubtasks((l) => l.filter((x) => x.id !== s.id))} aria-label={`Remove ${s.text}`}>
                    <Icon.x size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="join w-full">
            <input
              className="input join-item w-full"
              value={subText}
              onChange={(e) => setSubText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addSub();
                }
              }}
              placeholder="e.g. Write introduction"
              maxLength={LIMITS.subtaskText}
            />
            <button type="button" className="btn join-item btn-soft btn-primary" onClick={addSub}>Add</button>
          </div>
        </div>

        {error && <div role="alert" className="alert alert-error alert-soft text-sm">{error}</div>}
      </form>
    </Modal>
  );
}
