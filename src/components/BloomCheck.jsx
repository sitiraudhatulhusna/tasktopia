import { useEffect, useRef, useState } from "react";
import Confetti from "./Confetti";
import { Flower } from "./Doodles";

/** Round checkbox that blooms into a flower (with confetti) when completed. */
export default function BloomCheck({ checked, onChange, disabled, label, size = "md" }) {
  const [burst, setBurst] = useState(0);
  const prev = useRef(checked);

  useEffect(() => {
    if (checked && !prev.current) setBurst((b) => b + 1);
    prev.current = checked;
  }, [checked]);

  useEffect(() => {
    if (!burst) return undefined;
    const t = setTimeout(() => setBurst(0), 1000);
    return () => clearTimeout(t);
  }, [burst]);

  const sm = size === "sm";
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      disabled={disabled}
      aria-pressed={checked}
      aria-label={label}
      className={`group relative grid flex-none cursor-pointer place-items-center disabled:cursor-wait ${sm ? "h-8 w-8" : "h-10 w-10"}`}
    >
      <span
        className={`rounded-full border-2 border-lav-400 bg-base-100 transition duration-300 group-hover:scale-110 group-hover:bg-lav-50 group-aria-pressed:scale-0 ${sm ? "h-5 w-5" : "h-6 w-6"}`}
      />
      <Flower
        size={sm ? 26 : 32}
        petal="#f7a8c4"
        className="absolute scale-0 -rotate-90 transition duration-500 ease-[cubic-bezier(.3,1.8,.5,1)] group-aria-pressed:scale-100 group-aria-pressed:rotate-0"
      />
      {burst > 0 && <Confetti key={burst} />}
    </button>
  );
}
