import { useEffect, useState } from "react";

/** useState that remembers its value in this browser (for small preferences). */
export default function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? { ...initial, ...JSON.parse(raw) } : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage unavailable – keep it in memory */
    }
  }, [key, value]);

  return [value, setValue];
}
