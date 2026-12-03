import { createContext, useCallback, useContext, useRef, useState } from "react";

const ToastContext = createContext(() => {});

const STYLE = {
  success: { emoji: "🌸", cls: "border-mint-400" },
  error: { emoji: "😵", cls: "border-coral-400" },
  info: { emoji: "💡", cls: "border-lav-400" },
};

/** Pop-up notifications (daisyUI toast + alert). */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  const dismiss = useCallback((id) => setToasts((l) => l.filter((t) => t.id !== id)), []);

  const toast = useCallback(
    (message, type = "success") => {
      const id = ++idRef.current;
      setToasts((l) => [...l.slice(-3), { id, message, type }]);
      setTimeout(() => dismiss(id), type === "error" ? 5000 : 3000);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="toast toast-end toast-top z-[80] mt-16 max-lg:top-auto max-lg:bottom-24 max-lg:mt-0" aria-live="polite">
        {toasts.map((t) => {
          const s = STYLE[t.type] || STYLE.info;
          return (
            <button
              key={t.id}
              onClick={() => dismiss(t.id)}
              title="Dismiss"
              className={`alert max-w-[min(360px,calc(100vw-2rem))] animate-toast-in cursor-pointer border-0 border-l-4 bg-base-100 text-left font-medium whitespace-normal text-ink shadow-lift ${s.cls}`}
            >
              <span className="text-xl">{s.emoji}</span>
              <span className="text-sm">{t.message}</span>
            </button>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
