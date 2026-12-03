import { useEffect } from "react";
import { Icon } from "./Doodles";

/** daisyUI modal: bottom sheet on phones, centred dialog on larger screens. */
export default function Modal({ open, onClose, title, children, wide = false, footer }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="modal modal-open modal-bottom sm:modal-middle" role="dialog" aria-modal="true" aria-label={typeof title === "string" ? title : undefined}>
      <div className={`modal-box max-h-[92vh] animate-pop-in p-0 ${wide ? "sm:max-w-2xl" : "sm:max-w-lg"}`}>
        {title && (
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-base-300 bg-base-100 px-5 py-4">
            <h3 className="text-lg font-semibold">{title}</h3>
            <button className="btn btn-ghost btn-sm btn-circle" onClick={onClose} aria-label="Close">
              <Icon.x />
            </button>
          </div>
        )}
        <div className="px-5 py-4">{children}</div>
        {footer && (
          <div className="sticky bottom-0 flex flex-wrap justify-end gap-2 border-t border-base-300 bg-base-100 px-5 py-3">{footer}</div>
        )}
      </div>
      <button className="modal-backdrop bg-black/50" onClick={onClose} aria-label="Close" />
    </div>
  );
}
