import { Taskie } from "./Doodles";

export default function Logo({ compact = false, light = false }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`grid place-items-center rounded-2xl ${light ? "bg-white/20" : "bg-lav-50"} ${compact ? "h-9 w-9" : "h-10 w-10"}`}>
        <Taskie size={compact ? 28 : 32} />
      </span>
      <span className={`font-display font-bold tracking-tight ${compact ? "text-xl" : "text-2xl"} ${light ? "text-white" : "text-ink"}`}>
        task<span className={light ? "text-peach-100" : "text-primary"}>topia</span>
      </span>
    </div>
  );
}
