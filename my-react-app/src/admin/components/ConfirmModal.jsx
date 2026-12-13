import { X, AlertTriangle } from "lucide-react";

export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div
      className="admin-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) onCancel();
      }}
    >
      <div className="admin-modal compact" role="dialog" aria-modal="true" aria-labelledby="confirm-modal-title">
        <div className="admin-modal-head">
          <div>
            <span className="admin-eyebrow">Confirmation Required</span>
            <h2 id="confirm-modal-title">{title}</h2>
          </div>
          <button
            type="button"
            className="admin-modal-close"
            onClick={onCancel}
            disabled={loading}
            aria-label="Close modal"
          >
            <X size={16} />
          </button>
        </div>

        <div className="admin-modal-body">
          <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
            <div
              className="admin-stat-icon"
              style={{
                flexShrink: 0,
                background: variant === "danger" ? "#fef3f2" : "#fff0e2",
                color: variant === "danger" ? "#d92d20" : "#d95e00",
              }}
            >
              <AlertTriangle size={18} />
            </div>
            <p style={{ margin: 0, fontSize: 13.5, color: "#475467", lineHeight: 1.55 }}>{message}</p>
          </div>
        </div>

        <div className="admin-modal-foot">
          <button type="button" className="admin-btn" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`admin-btn ${variant === "danger" ? "admin-btn-danger-solid" : "admin-btn-primary"}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Processing..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
