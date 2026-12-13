import { X } from "lucide-react";

export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  confirmVariant = "danger",
  busy = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div
      className="adm-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onCancel();
      }}
    >
      <div className="adm-modal adm-modal-sm" role="dialog" aria-modal="true">
        <div className="adm-modal-head">
          <h3>{title}</h3>
          <button
            type="button"
            className="adm-modal-close"
            onClick={onCancel}
            disabled={busy}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>
        <div className="adm-modal-body">
          <p style={{ margin: 0, lineHeight: 1.55 }}>{message}</p>
        </div>
        <div className="adm-modal-actions">
          <button
            type="button"
            className="adm-btn adm-btn-neutral"
            onClick={onCancel}
            disabled={busy}
          >
            Cancel
          </button>
          <button
            type="button"
            className={`adm-btn ${
              confirmVariant === "primary"
                ? "adm-btn-primary"
                : confirmVariant === "success"
                ? "adm-btn-success"
                : "adm-btn-danger"
            }`}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? "Working..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
