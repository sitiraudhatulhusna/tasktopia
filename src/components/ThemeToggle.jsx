import { useTheme } from "../context/ThemeContext";
import { Icon } from "./Doodles";

/** Sun ↔ moon switch (daisyUI swap with a rotate animation). */
export default function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";
  return (
    <label className="swap swap-rotate btn btn-ghost btn-circle" title={dark ? "Switch to light mode" : "Switch to dark mode"}>
      <input type="checkbox" checked={dark} onChange={toggle} aria-label="Dark mode" />
      <Icon.sun className="swap-off text-peach-400" size={22} />
      <Icon.moon className="swap-on text-lav-400" size={22} />
    </label>
  );
}
