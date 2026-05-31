import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Pencil, Trash2, FileText, Download, Eye } from "lucide-react";
import { useCollection } from "../../../hooks/useCollection";
import { getReportes, eliminarReporte } from "../../../services/firestore";
import ConfirmDialog from "../../../components/admin/ConfirmDialog";
import { fmt } from "../../../lib/format";

const ESTADO_VARIANT = {
  borrador: "warn",
  publicado: "ok",
  archivado: "neutral",
};

export default function InformesEmpresaPage() {
  const navigate = useNavigate();
  const {
    data: reportes,
    loading,
    error,
    refresh,
  } = useCollection(() => getReportes(), []);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const handleEliminar = async () => {
    if (!confirmDialog) return;
    setActionLoading(true);
    try {
      await eliminarReporte(confirmDialog.reporte.id);
      await refresh();
      setConfirmDialog(null);
    } catch (e) {
      console.error("[reportes]", e);
      alert("No pudimos eliminar el reporte.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1 className="page-title">Informes empresa</h1>
          <p className="page-sub">Reportes ambientales por empresa</p>
        </div>
        <div className="page-actions">
          <button
            className="btn btn--primary"
            onClick={() => navigate("/admin/informes-empresa/nuevo")}
          >
            <Plus size={14} /> Nuevo informe
          </button>
        </div>
      </header>

      {loading ? (
        <p className="card-sub">Cargando…</p>
      ) : error ? (
        <div className="empty">
          <span className="empty-title">Error al cargar</span>
        </div>
      ) : !reportes || reportes.length === 0 ? (
        <div className="empty">
          <FileText size={28} color="var(--muted)" />
          <span className="empty-title">Aún no hay informes generados</span>
          <span>Apretá "Nuevo informe" para crear el primero.</span>
        </div>
      ) : (
        <article className="card">
          <ul className="reportes-list">
            {reportes.map((r) => (
              <li key={r.id}>
                <span className="reportes-icon" aria-hidden>
                  <FileText size={18} />
                </span>
                <div>
                  <div className="reportes-title">{r.titulo}</div>
                  <div className="reportes-meta">
                    {r.empresaNombre} · {r.tipoReporte} · {r.periodo || r.anio}{" "}
                    · {fmt(r.totalKg)} kg · {r.totalCo2.toFixed(1)} T CO₂
                  </div>
                </div>
                <span
                  className={`badge badge--${ESTADO_VARIANT[r.estado] || "neutral"}`}
                >
                  {r.estado}
                </span>
                <button
                  className="btn btn--ghost btn--sm"
                  onClick={() =>
                    navigate(`/admin/informes-empresa/${r.id}/editar`)
                  }
                >
                  <Pencil size={12} /> Editar
                </button>
                <button
                  className="btn btn--ghost btn--sm"
                  onClick={() => setConfirmDialog({ reporte: r })}
                  title="Eliminar"
                >
                  <Trash2 size={12} />
                </button>
              </li>
            ))}
          </ul>
        </article>
      )}

      <ConfirmDialog
        open={!!confirmDialog}
        title="Eliminar informe"
        message={`¿Eliminar el informe "${confirmDialog?.reporte.titulo}"? Esta acción es permanente y NO se puede deshacer.`}
        confirmLabel="Eliminar"
        variant="danger"
        loading={actionLoading}
        onConfirm={handleEliminar}
        onClose={() => !actionLoading && setConfirmDialog(null)}
      />

      <style>{`
        .reportes-list { list-style: none; padding: 0; margin: 0; }
        .reportes-list li {
          display: grid;
          grid-template-columns: 40px 1fr auto auto auto;
          gap: 12px; align-items: center;
          padding: 14px 0;
          border-bottom: 1px solid var(--line);
        }
        .reportes-list li:last-child { border-bottom: 0; }
        .reportes-icon {
          width: 40px; height: 40px;
          border-radius: 10px;
          background: var(--salvia-100);
          color: var(--teal);
          display: grid; place-items: center;
        }
        .reportes-title { font-weight: 600; color: var(--ink); }
        .reportes-meta  { font-size: .82rem; color: var(--muted); margin-top: 2px; }
      `}</style>
    </div>
  );
}
