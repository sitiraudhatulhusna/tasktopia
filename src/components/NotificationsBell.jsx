import { useApp } from "../context/AppContext";
import { dueInfo, DUE_TONES } from "../lib/dates";
import { Icon } from "./Doodles";

/** Bell with a dropdown of overdue + due-within-24h tasks. */
export default function NotificationsBell() {
  const { stats, ui } = useApp();
  const items = [...stats.overdue, ...stats.dueSoon.filter((t) => !stats.overdue.includes(t))];
  return (
    <div className="dropdown dropdown-end">
      <div tabIndex={0} role="button" className="btn btn-ghost btn-circle" aria-label={`Notifications (${items.length})`}>
        <div className="indicator">
          <Icon.bell />
          {items.length > 0 && <span className="indicator-item badge badge-secondary badge-xs h-4 min-w-4 px-1 text-[10px]">{items.length}</span>}
        </div>
      </div>
      <div tabIndex={0} className="dropdown-content z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-box bg-base-100 p-3 shadow-lift">
        <p className="px-1 pb-2 text-sm font-semibold">Heads up! 🔔</p>
        {items.length === 0 ? (
          <p className="px-1 pb-1 text-sm text-muted">You're all caught up – nothing overdue or due in the next 24 hours.</p>
        ) : (
          <ul className="grid max-h-80 gap-1 overflow-y-auto">
            {items.map((t) => {
              const d = dueInfo(t);
              return (
                <li key={t.id}>
                  <button
                    className="flex w-full items-center gap-2 rounded-xl p-2 text-left hover:bg-base-200"
                    onClick={() => {
                      document.activeElement?.blur();
                      ui.openTask(t);
                    }}
                  >
                    <span className="text-lg">{d?.tone === "overdue" ? "⏰" : "📅"}</span>
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">{t.title}</span>
                    {d && <span className={`badge badge-sm border-0 font-semibold ${DUE_TONES[d.tone]}`}>{d.label}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
