import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Phone,
  Mail,
  MoreHorizontal,
  Users,
  Power,
  PowerOff,
} from "lucide-react";
import { useCollection } from "../../../hooks/useCollection";
import {
  getRecolectores,
  desactivarRecolector,
  activarRecolector,
} from "../../../services/firestore";
import ConfirmDialog from "../../../components/admin/ConfirmDialog";
import { fmt, initials } from "../../../lib/format";

const AVATAR_COLORS = [
  "var(--teal)",
  "var(--verde)",
  "var(--teal-700)",
  "#9a8a44",
  "#6f7d8a",
  "#5f8a6b",
  "#7e6a8e",
  "#a16207",
];

export default function RecolectoresPage() {
  const navigate = useNavigate();
  const {
    data: recolectores,
    loading,
    error,
    refresh,
  } = useCollection(() => getRecolectores(), []);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const handleToggle = async () => {
    if (!confirmDialog) return;
    setActionLoading(true);
    try {
      if (confirmDialog.recolector.activo)
        await desactivarRecolector(confirmDialog.recolector.id);
      else await activarRecolector(confirmDialog.recolector.id);
      await refresh();
      setConfirmDialog(null);
    } catch (e) {
      console.error("[recolectores]", e);
      alert("No pudimos completar la acción.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1 className="page-title">Recolectores</h1>
          <p className="page-sub">Equipo en terreno</p>
        </div>
        <div className="page-actions">
          <button
            className="btn btn--primary"
            onClick={() => navigate("/admin/recolectores/nuevo")}
          >
            <Plus size={14} /> Nuevo recolector
          </button>
        </div>
      </header>

      {loading ? (
        <p className="card-sub">Cargando…</p>
      ) : error ? (
        <div className="empty">
          <span className="empty-title">Error al cargar</span>
        </div>
      ) : !recolectores || recolectores.length === 0 ? (
        <div className="empty">
          <Users size={28} color="var(--muted)" />
          <span className="empty-title">No hay recolectores registrados</span>
          <span>
            Primero creá el usuario en Authentication, luego asocialo acá con su
            UID.
          </span>
        </div>
      ) : (
        <section className="entity-grid">
          {recolectores.map((r, i) => (
            <article key={r.id} className="entity-card">
              <div className="entity-card-head">
                <div
                  className="entity-avatar"
                  style={{
                    background: AVATAR_COLORS[i % AVATAR_COLORS.length],
                  }}
                >
                  {initials(r.nombre)}
                </div>
                <div>
                  <div className="entity-name">{r.nombre}</div>
                  <div className="entity-sub">
                    {r.edad ? `${r.edad} años` : ""}
                    {r.genero ? ` · ${r.genero}` : ""}
                  </div>
                </div>
                <span className={`badge badge--${r.activo ? "ok" : "neutral"}`}>
                  {r.activo ? "Activo" : "Inactivo"}
                </span>
              </div>

              <div className="entity-stats">
                <div>
                  <div className="entity-stat-num">{fmt(r.puntosCalidad)}</div>
                  <div className="entity-stat-lbl">Puntos calidad</div>
                </div>
                <div>
                  <div className="entity-stat-num">{r.rachaDias}</div>
                  <div className="entity-stat-lbl">Días racha</div>
                </div>
              </div>

              {r.telefono && (
                <div className="entity-contact">
                  <span>
                    <Phone size={12} /> {r.telefono}
                  </span>
                </div>
              )}

              <div className="entity-card-foot">
                <button
                  className="btn btn--primary btn--sm"
                  onClick={() =>
                    navigate(`/admin/recolectores/${r.id}/entregas`)
                  }
                >
                  Ver entregas
                </button>
                <button
                  className="btn btn--ghost btn--sm"
                  onClick={() => navigate(`/admin/recolectores/${r.id}/editar`)}
                >
                  Editar
                </button>
                <button
                  className="btn btn--ghost btn--sm"
                  onClick={() => setConfirmDialog({ recolector: r })}
                  title={r.activo ? "Desactivar" : "Activar"}
                >
                  {r.activo ? <PowerOff size={12} /> : <Power size={12} />}
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      <ConfirmDialog
        open={!!confirmDialog}
        title={
          confirmDialog?.recolector.activo
            ? "Desactivar recolector"
            : "Reactivar recolector"
        }
        message={
          confirmDialog?.recolector.activo
            ? `¿Desactivar a ${confirmDialog.recolector.nombre}? No podrá registrar nuevas entregas, pero sus datos históricos se mantienen.`
            : `¿Reactivar a ${confirmDialog?.recolector.nombre}?`
        }
        confirmLabel={
          confirmDialog?.recolector.activo ? "Desactivar" : "Reactivar"
        }
        variant={confirmDialog?.recolector.activo ? "danger" : "default"}
        loading={actionLoading}
        onConfirm={handleToggle}
        onClose={() => !actionLoading && setConfirmDialog(null)}
      />

      <style>{`
        .entity-contact { display: flex; flex-direction: column; gap: 6px; font-size: .82rem; color: var(--muted); }
        .entity-contact span { display: inline-flex; align-items: center; gap: 6px; }
        .entity-card-foot { display: flex; gap: 6px; align-items: center; }
        .entity-card-foot .btn--primary { flex: 1; justify-content: center; }
      `}</style>
    </div>
  );
}
