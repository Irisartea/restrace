import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Pencil,
  Building2,
  MapPin,
  Mail,
  Phone,
  Power,
  PowerOff,
} from "lucide-react";
import { useCollection } from "../../../hooks/useCollection";
import {
  getEmpresas,
  desactivarEmpresa,
  activarEmpresa,
} from "../../../services/firestore";
import ConfirmDialog from "../../../components/admin/ConfirmDialog";
import { fmt } from "../../../lib/format";

/**
 * Listado de empresas. Permite:
 *  - Crear (botón → /admin/empresas/nueva, en tanda 2)
 *  - Editar (botón → /admin/empresas/:id/editar, tanda 2)
 *  - Ver sucursales (botón → /admin/empresas/:id/sucursales, tanda 3)
 *  - Desactivar / reactivar (soft delete)
 */
export default function EmpresasPage() {
  const navigate = useNavigate();
  const {
    data: empresas,
    loading,
    error,
    refresh,
  } = useCollection(() => getEmpresas(), []);

  const [confirmDialog, setConfirmDialog] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const handleToggleActiva = async () => {
    if (!confirmDialog) return;
    setActionLoading(true);
    try {
      if (confirmDialog.empresa.activa) {
        await desactivarEmpresa(confirmDialog.empresa.id);
      } else {
        await activarEmpresa(confirmDialog.empresa.id);
      }
      await refresh();
      setConfirmDialog(null);
    } catch (e) {
      console.error("[empresas] toggle activa:", e);
      alert("No pudimos completar la acción. Revisá la consola.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1 className="page-title">Empresas</h1>
          <p className="page-sub">Clientes con convenio activo</p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => navigate("/admin/empresas/nueva")}
          >
            <Plus size={14} /> Nueva empresa
          </button>
        </div>
      </header>

      {loading ? (
        <p className="card-sub">Cargando empresas…</p>
      ) : error ? (
        <div className="empty">
          <span className="empty-title">No pudimos cargar las empresas</span>
        </div>
      ) : !empresas || empresas.length === 0 ? (
        <div className="empty">
          <Building2 size={28} color="var(--muted)" />
          <span className="empty-title">
            No hay empresas registradas todavía
          </span>
          <span>Apretá "Nueva empresa" para crear la primera.</span>
        </div>
      ) : (
        <div className="dtable-wrap">
          <table className="dtable">
            <thead>
              <tr>
                <th>Empresa</th>
                <th>Rubro</th>
                <th>Ciudad</th>
                <th>Contacto</th>
                <th className="num">Empleados</th>
                <th>Estado</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {empresas.map((e) => (
                <tr key={e.id}>
                  <td>
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 10 }}
                    >
                      <span className="empresa-icon" aria-hidden>
                        <Building2 size={16} />
                      </span>
                      <span style={{ fontWeight: 600 }}>{e.nombre}</span>
                    </div>
                  </td>
                  <td>{e.rubro}</td>
                  <td>
                    {e.ciudad && (
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                          color: "var(--muted)",
                        }}
                      >
                        <MapPin size={12} /> {e.ciudad}
                      </span>
                    )}
                  </td>
                  <td>
                    <div style={{ fontSize: ".82rem", color: "var(--muted)" }}>
                      {e.contactoNombre && <div>{e.contactoNombre}</div>}
                      {e.contactoCorreo && (
                        <div
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <Mail size={11} /> {e.contactoCorreo}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="num">{fmt(e.cantidadEmpleados)}</td>
                  <td>
                    <span
                      className={`badge badge--${e.activa ? "ok" : "neutral"}`}
                    >
                      {e.activa ? "Activa" : "Inactiva"}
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
                          navigate(`/admin/empresas/${e.id}/sucursales`)
                        }
                      >
                        Sucursales
                      </button>
                      <button
                        className="btn btn--ghost btn--sm"
                        onClick={() =>
                          navigate(`/admin/empresas/${e.id}/editar`)
                        }
                      >
                        <Pencil size={12} /> Editar
                      </button>
                      <button
                        className="btn btn--ghost btn--sm"
                        onClick={() => setConfirmDialog({ empresa: e })}
                        title={e.activa ? "Desactivar" : "Activar"}
                      >
                        {e.activa ? (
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
          confirmDialog?.empresa.activa
            ? "Desactivar empresa"
            : "Reactivar empresa"
        }
        message={
          confirmDialog?.empresa.activa
            ? `¿Querés desactivar a ${confirmDialog.empresa.nombre}? Sus datos se mantienen pero no aparecerá en listados activos. Podés reactivarla después.`
            : `¿Querés reactivar a ${confirmDialog?.empresa.nombre}? Va a volver a aparecer en los listados activos.`
        }
        confirmLabel={
          confirmDialog?.empresa.activa ? "Desactivar" : "Reactivar"
        }
        variant={confirmDialog?.empresa.activa ? "danger" : "default"}
        loading={actionLoading}
        onConfirm={handleToggleActiva}
        onClose={() => !actionLoading && setConfirmDialog(null)}
      />

      <style>{`
        .empresa-icon {
          width: 32px; height: 32px;
          border-radius: 10px;
          background: var(--salvia-100);
          color: var(--teal);
          display: grid; place-items: center;
        }
      `}</style>
    </div>
  );
}
