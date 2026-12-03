import { useEffect, useRef } from "react";
import { useTheme } from "../context/ThemeContext";

/**
 * Cloudflare Turnstile CAPTCHA (free). Only shown when VITE_TURNSTILE_SITE_KEY is set.
 * The token goes to Supabase Auth, which verifies it server-side before logging in.
 */
export const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || "";

let scriptPromise;
function loadTurnstile() {
  if (window.turnstile) return Promise.resolve();
  scriptPromise ||= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("CAPTCHA failed to load"));
    document.head.appendChild(s);
  });
  return scriptPromise;
}

export default function Captcha({ onToken, resetKey }) {
  const box = useRef(null);
  const widget = useRef(null);
  const onTokenRef = useRef(onToken);
  onTokenRef.current = onToken;
  const { theme } = useTheme();

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return undefined;
    let cancelled = false;
    loadTurnstile()
      .then(() => {
        if (cancelled || !box.current) return;
        widget.current = window.turnstile.render(box.current, {
          sitekey: TURNSTILE_SITE_KEY,
          theme: theme === "dark" ? "dark" : "light",
          callback: (token) => onTokenRef.current(token),
          "expired-callback": () => onTokenRef.current(""),
          "error-callback": () => onTokenRef.current(""),
        });
      })
      .catch(() => onTokenRef.current(""));
    return () => {
      cancelled = true;
      if (widget.current !== null && window.turnstile) window.turnstile.remove(widget.current);
      widget.current = null;
    };
  }, [theme]);

  // Tokens can only be used once – get a fresh one after every attempt.
  useEffect(() => {
    if (resetKey && widget.current !== null && window.turnstile) {
      window.turnstile.reset(widget.current);
      onTokenRef.current("");
    }
  }, [resetKey]);

  if (!TURNSTILE_SITE_KEY) return null;
  return <div ref={box} className="flex min-h-[65px] justify-center" />;
}
