import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Pencil, IdCard, Power, PowerOff } from "lucide-react";
import { useCollection } from "../../../hooks/useCollection";
import {
  getUsuariosPorRol,
  getEmpresas,
  desactivarUsuario,
  activarUsuario,
} from "../../../services/firestore";
import ConfirmDialog from "../../../components/admin/ConfirmDialog";
import { initials } from "../../../lib/format";

/**
 * Cuentas empresa: usuarios con rol "empresa" en la colección usuarios.
 * Cada cuenta apunta a una empresa via empresaId.
 *
 * Flujo de creación (sin Cloud Functions):
 *  1. Admin crea el usuario en Firebase Console → Authentication
 *  2. Copia el UID generado
 *  3. Viene acá, "Nueva cuenta empresa", pega el UID + datos
 */
export default function CuentasEmpresaPage() {
  const navigate = useNavigate();
  const {
    data: cuentas,
    loading,
    error,
    refresh,
  } = useCollection(() => getUsuariosPorRol("empresa"), []);
  const { data: empresas } = useCollection(() => getEmpresas(), []);

  const [confirmDialog, setConfirmDialog] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Map empresaId → nombre para mostrar
  const empresasMap = useMemo(() => {
    if (!empresas) return new Map();
    return new Map(empresas.map((e) => [e.id, e.nombre]));
  }, [empresas]);

  const handleToggle = async () => {
    if (!confirmDialog) return;
    setActionLoading(true);
    try {
      if (confirmDialog.cuenta.activo)
        await desactivarUsuario(confirmDialog.cuenta.id);
      else await activarUsuario(confirmDialog.cuenta.id);
      await refresh();
      setConfirmDialog(null);
    } catch (e) {
      console.error("[cuentas]", e);
      alert("No pudimos completar la acción.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1 className="page-title">Cuentas empresa</h1>
          <p className="page-sub">Usuarios con acceso al portal empresa</p>
        </div>
        <div className="page-actions">
          <button
            className="btn btn--primary"
            onClick={() => navigate("/admin/cuentas-empresa/nueva")}
          >
            <Plus size={14} /> Nueva cuenta
          </button>
        </div>
      </header>

      {loading ? (
        <p className="card-sub">Cargando…</p>
      ) : error ? (
        <div className="empty">
          <span className="empty-title">Error al cargar</span>
        </div>
      ) : !cuentas || cuentas.length === 0 ? (
        <div className="empty">
          <IdCard size={28} color="var(--muted)" />
          <span className="empty-title">No hay cuentas empresa todavía</span>
          <span>
            Primero creá el usuario en Firebase Authentication, luego copiá el
            UID y apretá "Nueva cuenta".
          </span>
        </div>
      ) : (
        <div className="dtable-wrap">
          <table className="dtable">
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Correo</th>
                <th>Empresa asignada</th>
                <th>Estado</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {cuentas.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 10 }}
                    >
                      <span className="cuenta-avatar" aria-hidden>
                        {initials(u.nombre)}
                      </span>
                      <span style={{ fontWeight: 600 }}>{u.nombre}</span>
                    </div>
                  </td>
                  <td>{u.correo}</td>
                  <td>
                    {u.empresaId ? (
                      empresasMap.get(u.empresaId) || (
                        <span style={{ color: "var(--warn)" }}>
                          Empresa eliminada
                        </span>
                      )
                    ) : (
                      <span style={{ color: "var(--muted)" }}>Sin asignar</span>
                    )}
                  </td>
                  <td>
                    <span
                      className={`badge badge--${u.activo ? "ok" : "neutral"}`}
                    >
                      {u.activo ? "Activa" : "Inactiva"}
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
                          navigate(`/admin/cuentas-empresa/${u.id}/editar`)
                        }
                      >
                        <Pencil size={12} /> Editar
                      </button>
                      <button
                        className="btn btn--ghost btn--sm"
                        onClick={() => setConfirmDialog({ cuenta: u })}
                      >
                        {u.activo ? (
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
          confirmDialog?.cuenta.activo
            ? "Desactivar cuenta"
            : "Reactivar cuenta"
        }
        message={
          confirmDialog?.cuenta.activo
            ? `¿Desactivar la cuenta de ${confirmDialog.cuenta.nombre}? No podrá ingresar al portal.`
            : `¿Reactivar la cuenta de ${confirmDialog?.cuenta.nombre}?`
        }
        confirmLabel={confirmDialog?.cuenta.activo ? "Desactivar" : "Reactivar"}
        variant={confirmDialog?.cuenta.activo ? "danger" : "default"}
        loading={actionLoading}
        onConfirm={handleToggle}
        onClose={() => !actionLoading && setConfirmDialog(null)}
      />

      <style>{`
        .cuenta-avatar {
          width: 32px; height: 32px; border-radius: 50%;
          display: grid; place-items: center;
          background: var(--grad); color: var(--white);
          font-weight: 800; font-size: .76rem;
        }
      `}</style>
    </div>
  );
}
