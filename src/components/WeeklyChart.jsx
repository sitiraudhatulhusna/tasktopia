/**
 * Single-series bar chart: tasks completed per day this week.
 * One hue, thin rounded bars, recessive grid, hover tooltip per bar,
 * and a screen-reader table with the same numbers.
 */
export default function WeeklyChart({ week }) {
  const max = Math.max(4, ...week.map((d) => d.tasks));
  const ticks = [max, Math.round(max / 2), 0];

  return (
    <figure className="relative">
      <div className="flex h-44 gap-2">
        {/* y-axis */}
        <div className="flex flex-col justify-between pb-6 text-right text-[11px] text-muted">
          {ticks.map((t) => (
            <span key={t} className="leading-none">{t}</span>
          ))}
        </div>
        <div className="relative flex-1">
          {/* grid lines */}
          <div className="absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between">
            {ticks.map((t) => (
              <div key={t} className="border-t border-dashed border-base-300" />
            ))}
          </div>
          {/* bars */}
          <div className="absolute inset-x-0 top-0 bottom-0 grid grid-cols-7 gap-2">
            {week.map((d) => (
              <div key={d.label} className="flex h-full flex-col items-center">
                <div className="relative flex w-full flex-1 items-end justify-center">
                  <div
                    className="tooltip tooltip-top flex h-full w-full max-w-7 items-end"
                    data-tip={`${d.tasks} task${d.tasks === 1 ? "" : "s"} · ${d.label}`}
                  >
                    <div className="flex h-full w-full items-end rounded-t-md bg-lav-50">
                      <div
                        className="w-full rounded-t-md bg-lav-500 transition-all duration-700"
                        style={{ height: `${(d.tasks / max) * 100}%`, minHeight: d.tasks ? 4 : 0 }}
                      />
                    </div>
                  </div>
                </div>
                <span className={`mt-1.5 h-4.5 text-[11px] ${d.isToday ? "font-bold text-ink" : "text-muted"}`}>
                  {d.label.slice(0, 2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <table className="sr-only">
        <caption>Tasks completed per day this week</caption>
        <tbody>
          {week.map((d) => (
            <tr key={d.label}><th>{d.label}</th><td>{d.tasks}</td></tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
