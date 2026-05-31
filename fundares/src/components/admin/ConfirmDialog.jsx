import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

/**
 * Modal de confirmación reutilizable. Bloquea Escape para cerrar,
 * scroll lock del body, primary button con foco automático.
 *
 *   <ConfirmDialog
 *     open={openDialog}
 *     title="Eliminar empresa"
 *     message="¿Estás seguro? Esta acción se puede revertir."
 *     confirmLabel="Eliminar"
 *     onConfirm={async () => { await desactivar(); cerrar(); }}
 *     onClose={cerrar}
 *     variant="danger"
 *   />
 */
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  variant = "default", // "default" | "danger"
  loading = false,
  onConfirm,
  onClose,
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && !loading && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, loading, onClose]);

  if (!open) return null;

  return (
    <div
      className="confirm-overlay"
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.target === e.currentTarget && !loading && onClose()}
    >
      <div className="confirm-panel">
        <div className={`confirm-icon confirm-icon--${variant}`}>
          <AlertTriangle size={22} />
        </div>
        <h2 className="confirm-title">{title}</h2>
        <p className="confirm-message">{message}</p>
        <div className="confirm-actions">
          <button
            type="button"
            className="btn btn--ghost"
            onClick={onClose}
            disabled={loading}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`btn ${variant === "danger" ? "btn--danger-solid" : "btn--primary"}`}
            onClick={onConfirm}
            disabled={loading}
            autoFocus
          >
            {loading ? "Procesando…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
op;
