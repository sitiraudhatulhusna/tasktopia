/* Original hand-drawn style SVG doodles used across Tasktopia. */

const INK = "#33366b";

/** Taskie – the meadow's little seed mascot. */
export function Taskie({ size = 80, mood = "happy", className = "" }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden="true"
    >
      {/* sprout */}
      <path d="M50 26 C48 16 40 10 30 12 C32 22 40 27 50 26Z" fill="#a9cf6e" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M50 26 C52 15 61 9 72 11 C70 22 61 27 50 26Z" fill="#c4e08a" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M50 26 V32" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      {/* body */}
      <ellipse cx="50" cy="62" rx="34" ry="31" fill="#fbe38e" stroke={INK} strokeWidth="3.5" />
      <path d="M26 72 Q50 88 74 72" fill="none" stroke="#f5cf5b" strokeWidth="4" strokeLinecap="round" opacity=".7" />
      {/* face */}
      {mood === "sleepy" ? (
        <>
          <path d="M34 58 q5 4 10 0" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <path d="M56 58 q5 4 10 0" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="39" cy="58" r="4" fill={INK} />
          <circle cx="61" cy="58" r="4" fill={INK} />
          <circle cx="40.5" cy="56.5" r="1.3" fill="#fff" />
          <circle cx="62.5" cy="56.5" r="1.3" fill="#fff" />
        </>
      )}
      <ellipse cx="30" cy="67" rx="5.5" ry="3.4" fill="#f7a8c4" />
      <ellipse cx="70" cy="67" rx="5.5" ry="3.4" fill="#f7a8c4" />
      {mood === "wow" ? (
        <ellipse cx="50" cy="69" rx="4" ry="5" fill={INK} />
      ) : (
        <path d="M44 67 Q50 74 56 67" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      )}
    </svg>
  );
}

/** Puff – a sleepy cloud friend. */
export function CloudBuddy({ size = 120, className = "", face = true }) {
  return (
    <svg className={className} width={size} height={size * 0.62} viewBox="0 0 160 100" aria-hidden="true">
      <path
        d="M30 84 C10 84 6 60 24 54 C20 34 44 24 58 36 C64 14 100 12 106 36 C122 26 146 38 138 58 C156 62 152 86 132 84 Z"
        fill="#fffaf0"
        stroke={INK}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {face && (
        <>
          <path d="M64 60 q5 4 10 0" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <path d="M88 60 q5 4 10 0" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="58" cy="69" rx="5" ry="3" fill="#f7a8c4" />
          <ellipse cx="104" cy="69" rx="5" ry="3" fill="#f7a8c4" />
          <path d="M77 70 q4 3 8 0" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

/** Plain soft cloud (no outline) for skies. */
export function SoftCloud({ className = "", style }) {
  return (
    <svg className={className} style={style} viewBox="0 0 200 90" aria-hidden="true">
      <path
        d="M30 80 C8 80 6 54 28 50 C26 28 56 18 72 34 C80 8 128 6 134 34 C150 22 182 32 176 56 C196 60 194 82 172 80 Z"
        fill="#fffaf0"
      />
    </svg>
  );
}

/** Five-petal flower – also used as the task checkbox. */
export function Flower({ size = 28, petal = "#f7a8c4", center = "#fbe38e", className = "" }) {
  const petals = [0, 72, 144, 216, 288];
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      {petals.map((r) => (
        <ellipse
          key={r}
          cx="20"
          cy="10.5"
          rx="6.5"
          ry="8"
          fill={petal}
          stroke={INK}
          strokeWidth="2"
          transform={`rotate(${r} 20 20)`}
        />
      ))}
      <circle cx="20" cy="20" r="5.5" fill={center} stroke={INK} strokeWidth="2" />
    </svg>
  );
}

export function Mushroom({ size = 50, className = "" }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 60 60" aria-hidden="true">
      <path d="M22 36 h16 v14 q0 5 -8 5 q-8 0 -8 -5z" fill="#fffaf0" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M6 36 C6 14 54 14 54 36 Z" fill="#f26b6b" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
      <circle cx="20" cy="27" r="4" fill="#fffaf0" />
      <circle cx="35" cy="22" r="3" fill="#fffaf0" />
      <circle cx="44" cy="31" r="3.4" fill="#fffaf0" />
    </svg>
  );
}

export function Star({ size = 26, fill = "#fbe38e", className = "", style }) {
  return (
    <svg className={className} style={style} width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path
        d="M20 3 L24.6 14.6 L37 15.4 L27.4 23.3 L30.6 35.5 L20 28.6 L9.4 35.5 L12.6 23.3 L3 15.4 L15.4 14.6Z"
        fill={fill}
        stroke={INK}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Sparkle({ size = 22, fill = "#fff", className = "", style }) {
  return (
    <svg className={className} style={style} width={size} height={size} viewBox="0 0 30 30" aria-hidden="true">
      <path d="M15 1 C16 11 19 14 29 15 C19 16 16 19 15 29 C14 19 11 16 1 15 C11 14 14 11 15 1Z" fill={fill} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

export function Bird({ className = "", style }) {
  return (
    <svg className={className} style={style} width="34" height="14" viewBox="0 0 34 14" aria-hidden="true">
      <path d="M1 9 Q9 1 17 9 Q25 1 33 9" fill="none" stroke="#7d93c9" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

/** Rolling hills with grass tufts, used at the bottom of the hero. */
export function Hills({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M0 120 C180 40 330 40 470 110 C590 170 700 70 860 70 C1020 70 1100 150 1240 110 C1330 84 1390 70 1440 74 V220 H0Z"
        fill="#c6dd8a"
        stroke={INK}
        strokeWidth="3"
      />
      <path
        d="M0 170 C220 110 400 130 560 165 C720 200 880 120 1060 132 C1220 142 1330 170 1440 150 V220 H0Z"
        fill="#d8e8a2"
      />
      {[90, 300, 640, 980, 1180, 1360].map((x, i) => (
        <path
          key={x}
          d={`M${x} ${150 + (i % 2) * 18} l4 -14 M${x + 9} ${150 + (i % 2) * 18} l0 -18 M${x + 18} ${150 + (i % 2) * 18} l-4 -14`}
          stroke={INK}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

/** Scalloped / wavy edge divider. */
export function Wave({ color = "#fbf6ec", flip = false, className = "" }) {
  return (
    <svg
      className={`block h-[34px] w-full ${className}`}
      viewBox="0 0 1440 40"
      preserveAspectRatio="none"
      style={{ transform: flip ? "scaleY(-1)" : undefined }}
      aria-hidden="true"
    >
      <path
        d="M0 0 H1440 V18 Q1410 40 1380 18 T1320 18 T1260 18 T1200 18 T1140 18 T1080 18 T1020 18 T960 18 T900 18 T840 18 T780 18 T720 18 T660 18 T600 18 T540 18 T480 18 T420 18 T360 18 T300 18 T240 18 T180 18 T120 18 T60 18 T0 18Z"
        fill={color}
      />
    </svg>
  );
}

/** Taskie studying on a stack of books – hero illustration. */
export function StudyScene({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 260 200" aria-hidden="true">
      <ellipse cx="130" cy="186" rx="105" ry="10" fill="#2d2a4a" opacity=".08" />
      {/* books */}
      <rect x="52" y="150" width="150" height="30" rx="6" fill="#f47a9b" stroke={INK} strokeWidth="3" />
      <rect x="52" y="150" width="14" height="30" fill="#ffd9e3" stroke={INK} strokeWidth="3" />
      <rect x="66" y="122" width="132" height="28" rx="6" fill="#8b7cf6" stroke={INK} strokeWidth="3" />
      <path d="M180 128 v16" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".6" />
      <rect x="60" y="96" width="140" height="26" rx="6" fill="#ffa94d" stroke={INK} strokeWidth="3" />
      <rect x="60" y="96" width="14" height="26" fill="#ffe3c2" stroke={INK} strokeWidth="3" />
      {/* pencil */}
      <g transform="rotate(-28 214 120)">
        <rect x="196" y="112" width="52" height="12" rx="3" fill="#f5c518" stroke={INK} strokeWidth="2.6" />
        <path d="M248 112 l12 6 -12 6z" fill="#ffe3c2" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        <rect x="190" y="112" width="8" height="12" rx="2" fill="#f47a9b" stroke={INK} strokeWidth="2.6" />
      </g>
      {/* clock */}
      <circle cx="40" cy="70" r="22" fill="#fff" stroke={INK} strokeWidth="3" />
      <path d="M40 56 V70 L50 76" stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none" />
      {/* Taskie */}
      <g transform="translate(88 6) scale(.9)">
        <path d="M50 26 C48 16 40 10 30 12 C32 22 40 27 50 26Z" fill="#a9cf6e" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M50 26 C52 15 61 9 72 11 C70 22 61 27 50 26Z" fill="#c4e08a" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <ellipse cx="50" cy="62" rx="34" ry="31" fill="#fbe38e" stroke={INK} strokeWidth="3.5" />
        <circle cx="39" cy="58" r="4" fill={INK} />
        <circle cx="61" cy="58" r="4" fill={INK} />
        <ellipse cx="30" cy="67" rx="5.5" ry="3.4" fill="#f7a8c4" />
        <ellipse cx="70" cy="67" rx="5.5" ry="3.4" fill="#f7a8c4" />
        <path d="M44 67 Q50 74 56 67" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      </g>
      {/* sparkles */}
      <path d="M214 40 c1 8 3 10 11 11 c-8 1 -10 3 -11 11 c-1 -8 -3 -10 -11 -11 c8 -1 10 -3 11 -11z" fill="#fff" stroke={INK} strokeWidth="2" />
      <circle cx="232" cy="80" r="4" fill="#f47a9b" />
      <circle cx="74" cy="34" r="3.5" fill="#8b7cf6" />
    </svg>
  );
}

/* Tiny line icons (stroke = currentColor) */
const iconProps = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

const mk = (paths) => {
  const Comp = ({ size = 20, className = "" }) => (
    <svg {...iconProps} width={size} height={size} className={className}>
      {paths}
    </svg>
  );
  return Comp;
};

export const Icon = {
  home: mk(<><path d="M3 11 12 4l9 7" /><path d="M5 10v10h14V10" /><path d="M10 20v-6h4v6" /></>),
  list: mk(<><path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1" /><circle cx="4.5" cy="12" r="1" /><circle cx="4.5" cy="18" r="1" /></>),
  board: mk(<><rect x="3" y="4" width="5" height="16" rx="1.5" /><rect x="10" y="4" width="5" height="10" rx="1.5" /><rect x="17" y="4" width="4" height="13" rx="1.5" /></>),
  calendar: mk(<><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></>),
  timer: mk(<><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2.5M9 2h6" /></>),
  book: mk(<><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M4 19V5M8 7h7" /></>),
  user: mk(<><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>),
  logout: mk(<><path d="M15 4h4v16h-4" /><path d="M10 8l-4 4 4 4" /><path d="M6 12h10" /></>),
  plus: mk(<path d="M12 5v14M5 12h14" />),
  pencil: mk(<><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="m13.5 6.5 4 4" /></>),
  trash: mk(<><path d="M4 7h16" /><path d="M9 7V4h6v3" /><path d="M6 7l1 13h10l1-13" /></>),
  check: mk(<path d="m5 12 5 5 9-10" />),
  x: mk(<path d="M6 6l12 12M18 6 6 18" />),
  eye: mk(<><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>),
  eyeOff: mk(<><path d="M3 3l18 18" /><path d="M10.6 5.1A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 3.9M6.6 6.6C3.8 8.4 2 12 2 12s4 7 10 7a9.6 9.6 0 0 0 4.4-1" /></>),
  bell: mk(<><path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4z" /><path d="M10 21h4" /></>),
  search: mk(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>),
  flame: mk(<path d="M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-6 1-9.5z" />),
  pin: mk(<><path d="M9 4h6l-1 6 3 3H7l3-3z" /><path d="M12 13v7" /></>),
  clock: mk(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>),
  left: mk(<path d="m15 6-6 6 6 6" />),
  right: mk(<path d="m9 6 6 6-6 6" />),
  play: mk(<path d="M7 4v16l13-8z" />),
  pause: mk(<><path d="M8 5v14M16 5v14" /></>),
  reset: mk(<><path d="M4 4v6h6" /><path d="M5 15a8 8 0 1 0 2-8.5L4 10" /></>),
  dots: mk(<><circle cx="5" cy="12" r="1.2" /><circle cx="12" cy="12" r="1.2" /><circle cx="19" cy="12" r="1.2" /></>),
  target: mk(<><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>),
  note: mk(<><path d="M5 3h10l4 4v14H5z" /><path d="M15 3v4h4M8 12h8M8 16h5" /></>),
  checklist: mk(<><path d="m4 6 1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17" /><path d="M11 6h9M11 12h9M11 18h9" /></>),
  settings: mk(<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></>),
  sparkles: mk(<><path d="M12 3c.6 4 2 5.4 6 6-4 .6-5.4 2-6 6-.6-4-2-5.4-6-6 4-.6 5.4-2 6-6z" /><path d="M19 15c.3 2 1 2.7 3 3-2 .3-2.7 1-3 3-.3-2-1-2.7-3-3 2-.3 2.7-1 3-3z" /></>),
  arrowRight: mk(<path d="M5 12h14M13 6l6 6-6 6" />),
  sun: mk(<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>),
  moon: mk(<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />),
  monitor: mk(<><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>),
};
