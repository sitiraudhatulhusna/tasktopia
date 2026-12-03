import { useCallback, useEffect, useRef, useState } from "react";

/** Gentle two-note chime using the Web Audio API (no sound files needed). */
function chime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [660, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      osc.type = "sine";
      const t = ctx.currentTime + i * 0.25;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.65);
    });
  } catch {
    /* audio not available */
  }
}

/**
 * Pomodoro timer that lives at the app-shell level, so it keeps running
 * while the student moves between pages.
 */
export default function useFocusTimer(prefs, onFocusComplete) {
  const durations = {
    focus: prefs.focusMin * 60,
    short: prefs.shortMin * 60,
    long: prefs.longMin * 60,
  };
  const [mode, setMode] = useState("focus");
  const [remaining, setRemaining] = useState(durations.focus);
  const [running, setRunning] = useState(false);
  const [cycles, setCycles] = useState(0); // finished focus sessions this visit
  const [taskId, setTaskId] = useState("");
  const endAt = useRef(0);
  const completeRef = useRef(onFocusComplete);
  completeRef.current = onFocusComplete;

  const total = durations[mode];

  // When settings change and the timer is idle, show the new length.
  useEffect(() => {
    if (!running) setRemaining(durations[mode]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefs.focusMin, prefs.shortMin, prefs.longMin, mode]);

  const finish = useCallback(() => {
    setRunning(false);
    chime();
    if (mode === "focus") {
      const next = cycles + 1;
      setCycles(next);
      completeRef.current?.(prefs.focusMin, taskId);
      const nextMode = next % 4 === 0 ? "long" : "short";
      setMode(nextMode);
      setRemaining(durations[nextMode]);
    } else {
      setMode("focus");
      setRemaining(durations.focus);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, cycles, taskId, prefs.focusMin, prefs.shortMin, prefs.longMin]);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      const left = Math.max(0, Math.round((endAt.current - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) finish();
    }, 250);
    return () => clearInterval(id);
  }, [running, finish]);

  // Show the countdown in the browser tab while running
  useEffect(() => {
    const base = "Tasktopia";
    if (!running) {
      document.title = base;
      return undefined;
    }
    const m = String(Math.floor(remaining / 60)).padStart(2, "0");
    const s = String(remaining % 60).padStart(2, "0");
    document.title = `${m}:${s} · ${mode === "focus" ? "Focus" : "Break"} – ${base}`;
    return undefined;
  }, [running, remaining, mode]);

  const start = () => {
    endAt.current = Date.now() + remaining * 1000;
    setRunning(true);
  };
  const pause = () => setRunning(false);
  const reset = () => {
    setRunning(false);
    setRemaining(durations[mode]);
  };
  const switchMode = (m) => {
    setRunning(false);
    setMode(m);
    setRemaining(durations[m]);
  };

  return { mode, remaining, total, running, cycles, taskId, setTaskId, start, pause, reset, switchMode };
}
