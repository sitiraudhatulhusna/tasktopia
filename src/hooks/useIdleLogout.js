import { useEffect, useRef } from "react";

const EVENTS = ["pointerdown", "keydown", "scroll", "touchstart", "mousemove"];

/**
 * Logs the student out after `minutes` without any activity
 * (protects accounts on shared / lab computers). Paused while `paused` is true.
 */
export default function useIdleLogout(onIdle, { minutes = 30, paused = false } = {}) {
  const last = useRef(Date.now());
  const cb = useRef(onIdle);
  cb.current = onIdle;

  useEffect(() => {
    let lastWrite = 0;
    const bump = () => {
      const now = Date.now();
      if (now - lastWrite > 5000) {
        last.current = now;
        lastWrite = now;
      }
    };
    EVENTS.forEach((e) => window.addEventListener(e, bump, { passive: true }));
    return () => EVENTS.forEach((e) => window.removeEventListener(e, bump));
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      if (paused) {
        last.current = Date.now();
        return;
      }
      if (Date.now() - last.current > minutes * 60_000) cb.current();
    }, 30_000);
    return () => clearInterval(id);
  }, [minutes, paused]);
}
