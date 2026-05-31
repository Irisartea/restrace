import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Pencil, Package, Power, PowerOff } from "lucide-react";
import { useCollection } from "../../../../hooks/useCollection";
import {
  getMateriales,
  desactivarMaterial,
  activarMaterial,
} from "../../../../services/firestore";
import ConfirmDialog from "../../../../components/admin/ConfirmDialog";
import { fmt } from "../../../../lib/format";

export default function MaterialesListPage() {
  const navigate = useNavigate();
  const {
    data: materiales,
    loading,
    error,
    refresh,
  } = useCollection(() => getMateriales(), []);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const handleToggle = async () => {
    if (!confirmDialog) return;
    setActionLoading(true);
    try {
      if (confirmDialog.material.activo)
        await desactivarMaterial(confirmDialog.material.id);
      else await activarMaterial(confirmDialog.material.id);
      await refresh();
      setConfirmDialog(null);
    } catch (e) {
      console.error("[materiales]", e);
      alert("No pudimos completar la acción.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1 className="page-title">Materiales</h1>
          <p className="page-sub">Catálogo y factores de cálculo de impacto</p>
        </div>
        <div className="page-actions">
          <button
            className="btn btn--primary"
            onClick={() => navigate("/admin/materiales/nuevo")}
          >
            <Plus size={14} /> Nuevo material
          </button>
        </div>
      </header>

      {loading ? (
        <p className="card-sub">Cargando…</p>
      ) : error ? (
        <div className="empty">
          <span className="empty-title">Error al cargar</span>
        </div>
      ) : !materiales || materiales.length === 0 ? (
        <div className="empty">
          <Package size={28} color="var(--muted)" />
          <span className="empty-title">Aún no hay materiales</span>
          <span>Apretá "Nuevo material" para crear el primero.</span>
        </div>
      ) : (
        <div className="dtable-wrap">
          <table className="dtable">
            <thead>
              <tr>
                <th>Material</th>
                <th>Unidad</th>
                <th className="num">Factor CO₂</th>
                <th className="num">Factor Agua</th>
                <th className="num">Precio / kg</th>
                <th>Estado</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {materiales.map((m) => (
                <tr key={m.id}>
                  <td style={{ fontWeight: 600 }}>{m.nombre}</td>
                  <td>{m.unidad}</td>
                  <td className="num">{fmt(m.factorCo2)}</td>
                  <td className="num">{fmt(m.factorAgua)}</td>
                  <td className="num">Bs {fmt(m.precioKg)}</td>
                  <td>
                    <span
                      className={`badge badge--${m.activo ? "ok" : "neutral"}`}
                    >
                      {m.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td>
                    <div
                      style={{
                        display: "flex",
                        gap: 6,
                        justifyContent: "flex-end",
                      }}
                    >
                      <button
                        className="btn btn--ghost btn--sm"
                        onClick={() =>
                          navigate(`/admin/materiales/${m.id}/editar`)
                        }
                      >
                        <Pencil size={12} /> Editar
                      </button>
                      <button
                        className="btn btn--ghost btn--sm"
                        onClick={() => setConfirmDialog({ material: m })}
                      >
                        {m.activo ? (
                          <PowerOff size={12} />
                        ) : (
                          <Power size={12} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmDialog}
        title={
          confirmDialog?.material.activo
            ? "Desactivar material"
            : "Reactivar material"
        }
        message={
          confirmDialog?.material.activo
            ? `¿Desactivar "${confirmDialog.material.nombre}"? No estará disponible para nuevas entregas.`
            : `¿Reactivar "${confirmDialog?.material.nombre}"?`
        }
        confirmLabel={
          confirmDialog?.material.activo ? "Desactivar" : "Reactivar"
        }
        variant={confirmDialog?.material.activo ? "danger" : "default"}
        loading={actionLoading}
        onConfirm={handleToggle}
        onClose={() => !actionLoading && setConfirmDialog(null)}
      />
    </div>
  );
}
