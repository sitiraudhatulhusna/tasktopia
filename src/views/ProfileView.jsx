import { useState } from "react";
import { supabase } from "../supabase";
import { useApp } from "../context/AppContext";
import { computeBadges } from "../lib/stats";
import { formatDate, formatMinutes } from "../lib/dates";
import { useToast } from "../components/Toast";
import { useTheme } from "../context/ThemeContext";
import { Icon } from "../components/Doodles";

export default function ProfileView() {
  const { user, name, tasks, courses, stats, prefs, setPrefs, logout } = useApp();
  const toast = useToast();
  const { pref: themePref, setPref: setThemePref } = useTheme();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(name);
  const [saving, setSaving] = useState(false);
  const badges = computeBadges(tasks, stats, courses);
  const unlocked = badges.filter((b) => b.unlocked).length;
  const joined = user.metadata?.creationTime ? new Date(user.metadata.creationTime) : null;

  const saveName = async (e) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean || clean.length > 40) return toast("Name must be 1–40 characters.", "error");
    setSaving(true);
    try {
      // Saved in Supabase Auth user metadata; App.jsx receives the update automatically
      const { error } = await supabase.auth.updateUser({ data: { display_name: clean } });
      if (error) throw error;
      setEditing(false);
      toast("Name updated!");
    } catch {
      toast("Couldn't update your name. Try again.", "error");
    }
    setSaving(false);
  };

  const setPref = (key, value) => setPrefs((p) => ({ ...p, [key]: value }));

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
      {/* Profile card */}
      <section className="card-soft h-fit overflow-hidden text-center">
        <div className="h-24 bg-gradient-to-br from-lav-500 via-lav-400 to-blush-400" />
        <div className="-mt-12 px-6 pb-6">
          <div className="avatar avatar-placeholder">
            <div className="w-24 rounded-full bg-gradient-to-br from-blush-400 to-lav-500 text-white ring-4 ring-base-100">
              <span className="font-display text-4xl font-semibold">{name.charAt(0).toUpperCase()}</span>
            </div>
          </div>
          {editing ? (
            <form onSubmit={saveName} className="join mt-3 w-full">
              <input className="input join-item w-full" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={40} autoFocus aria-label="Display name" />
              <button className="btn btn-primary join-item" disabled={saving}>{saving ? <span className="loading loading-spinner loading-xs" /> : "Save"}</button>
            </form>
          ) : (
            <h2 className="mt-3 flex items-center justify-center gap-1.5 text-2xl font-semibold">
              {name}
              <button className="btn btn-ghost btn-xs btn-circle" onClick={() => { setDraft(name); setEditing(true); }} aria-label="Edit name">
                <Icon.pencil size={14} />
              </button>
            </h2>
          )}
          <p className="text-sm break-all text-muted">{user.email}</p>
          {joined && <p className="mt-1 text-xs text-muted">Member since {formatDate(joined, { month: "long", year: "numeric" })}</p>}

          <div className="mt-5 grid grid-cols-3 gap-2">
            <div className="rounded-2xl bg-mint-50 p-3"><p className="text-xl font-bold">{stats.done.length}</p><p className="text-[11px] text-muted">completed</p></div>
            <div className="rounded-2xl bg-lav-50 p-3"><p className="text-xl font-bold">{formatMinutes(stats.focusTotal)}</p><p className="text-[11px] text-muted">focused</p></div>
            <div className="rounded-2xl bg-peach-50 p-3"><p className="text-xl font-bold">{stats.streak}🔥</p><p className="text-[11px] text-muted">day streak</p></div>
          </div>

          <button className="btn btn-ghost mt-5 w-full rounded-full text-error" onClick={logout}>
            <Icon.logout size={18} /> Log out
          </button>
        </div>
      </section>

      <div className="grid content-start gap-6">
        {/* Achievements */}
        <section className="card-soft p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Achievements</h3>
              <p className="text-xs text-muted">{unlocked} of {badges.length} unlocked</p>
            </div>
            <progress className="progress progress-primary h-2 w-28" value={unlocked} max={badges.length} />
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {badges.map((b) => (
              <li
                key={b.id}
                className={`rounded-2xl p-4 text-center transition ${b.unlocked ? "bg-gradient-to-br from-lav-50 to-blush-50 hover:-translate-y-1" : "bg-base-200 opacity-60 grayscale"}`}
                title={b.desc}
              >
                <span className={`text-3xl ${b.unlocked ? "" : "opacity-50"}`}>{b.unlocked ? b.emoji : "🔒"}</span>
                <p className="mt-1 text-sm font-semibold">{b.name}</p>
                <p className="text-[11px] leading-tight text-muted">{b.desc}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Preferences */}
        <section className="card-soft p-5 sm:p-6">
          <h3 className="flex items-center gap-2 text-lg font-semibold"><Icon.settings size={18} /> Preferences</h3>
          <p className="text-xs text-muted">Saved on this device.</p>

          <div className="mt-5 grid gap-2">
            <span className="text-sm font-semibold">Appearance</span>
            <div className="join w-full sm:w-auto">
              {[
                ["light", "Light", Icon.sun],
                ["dark", "Dark", Icon.moon],
                ["system", "Match device", Icon.monitor],
              ].map(([id, label, Ico]) => (
                <button
                  key={id}
                  onClick={() => setThemePref(id)}
                  aria-pressed={themePref === id}
                  className={`btn join-item btn-sm flex-1 gap-1.5 sm:flex-none sm:px-5 ${themePref === id ? "btn-primary" : "btn-ghost border-base-300"}`}
                >
                  <Ico size={16} /> {label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 grid gap-6 md:grid-cols-2">
            <label className="grid gap-2">
              <span className="flex justify-between text-sm font-semibold">
                Daily goal <span className="text-primary">{prefs.dailyGoal} task{prefs.dailyGoal > 1 ? "s" : ""}</span>
              </span>
              <input type="range" min={1} max={10} value={prefs.dailyGoal} onChange={(e) => setPref("dailyGoal", Number(e.target.value))} className="range range-primary range-sm" />
              <span className="flex justify-between px-1 text-[10px] text-muted"><span>1</span><span>5</span><span>10</span></span>
            </label>

            <div className="grid gap-2">
              <span className="text-sm font-semibold">Focus timer</span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  ["focusMin", "Focus", [15, 20, 25, 30, 45, 50, 60]],
                  ["shortMin", "Short", [3, 5, 10]],
                  ["longMin", "Long", [10, 15, 20, 30]],
                ].map(([key, label, options]) => (
                  <label key={key} className="grid gap-1">
                    <span className="text-[11px] text-muted">{label}</span>
                    <select className="select select-sm w-full" value={prefs[key]} onChange={(e) => setPref(key, Number(e.target.value))}>
                      {options.map((o) => <option key={o} value={o}>{o} min</option>)}
                    </select>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
