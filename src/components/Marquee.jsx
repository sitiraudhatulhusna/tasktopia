/** Scrolling ticker banner. */
export default function Marquee({ items, className = "bg-neutral text-neutral-content" }) {
  const row = [...items, ...items];
  return (
    <div className={`relative overflow-hidden py-2.5 text-xs font-semibold tracking-wider whitespace-nowrap uppercase ${className}`} aria-hidden="true">
      <div className="inline-flex animate-marquee">
        {[0, 1].map((copy) => (
          <div className="inline-flex" key={copy}>
            {row.map((text, i) => (
              <span className="inline-flex items-center gap-3 pr-10" key={`${copy}-${i}`}>
                <span className="text-peach-400">✦</span>
                {text}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
