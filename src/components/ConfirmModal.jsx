import Modal from "./Modal";
import { Taskie } from "./Doodles";

export default function ConfirmModal({ confirm, onClose }) {
  if (!confirm) return null;
  const run = async () => {
    onClose();
    await confirm.onConfirm();
  };
  return (
    <Modal open onClose={onClose}>
      <div className="py-2 text-center">
        <Taskie size={76} mood="wow" className="mx-auto" />
        <h3 className="mt-2 text-xl font-semibold">{confirm.title}</h3>
        <p className="mt-1 text-sm break-words text-muted">{confirm.message}</p>
        <div className="mt-5 flex justify-center gap-2">
          <button className="btn btn-ghost rounded-full" onClick={onClose} autoFocus>
            Cancel
          </button>
          <button className="btn btn-error rounded-full px-6" onClick={run}>
            {confirm.confirmLabel || "Delete"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
