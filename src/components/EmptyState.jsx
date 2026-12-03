import { Taskie, Flower, Mushroom } from "./Doodles";

export default function EmptyState({ title, text, action, compact = false }) {
  return (
    <div className={`text-center ${compact ? "py-4" : "py-10"}`}>
      <div className="flex items-end justify-center gap-1">
        {!compact && <Mushroom size={40} />}
        <Taskie size={compact ? 64 : 88} mood="sleepy" className="animate-float" />
        {!compact && <Flower size={28} />}
      </div>
      <h3 className={`mt-3 font-semibold ${compact ? "text-base" : "text-xl"}`}>{title}</h3>
      {text && <p className="mx-auto mt-1 max-w-xs text-sm text-muted">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
