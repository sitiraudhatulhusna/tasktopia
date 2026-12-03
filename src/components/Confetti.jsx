import { useMemo } from "react";

const COLORS = ["#f7a8c4", "#fbe38e", "#a9cf6e", "#c9b8f5", "#9fd3f0", "#ffb38a"];
const SHAPES = ["✿", "★", "●", "♥", "✦"];

/** A small one-shot burst of doodle confetti. Parent removes it after ~1s. */
export default function Confetti({ pieces = 16 }) {
  const bits = useMemo(
    () =>
      Array.from({ length: pieces }, (_, i) => {
        const angle = (Math.PI * 2 * i) / pieces + Math.random() * 0.5;
        const dist = 40 + Math.random() * 50;
        return {
          id: i,
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist - 20,
          r: Math.random() * 360,
          color: COLORS[i % COLORS.length],
          shape: SHAPES[i % SHAPES.length],
          size: 10 + Math.random() * 8,
        };
      }),
    [pieces]
  );

  return (
    <span className="pointer-events-none absolute top-1/2 left-1/2 z-[5]" aria-hidden="true">
      {bits.map((b) => (
        <span
          key={b.id}
          className="absolute top-0 left-0 -translate-1/2 animate-burst [text-shadow:0_0_1px_#33366b]"
          style={{
            "--x": `${b.x}px`,
            "--y": `${b.y}px`,
            "--r": `${b.r}deg`,
            color: b.color,
            fontSize: b.size,
          }}
        >
          {b.shape}
        </span>
      ))}
    </span>
  );
}
