import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Menu, LogOut } from "lucide-react";
import EmpresaSidebar from "./EmpresaSidebar";
import { useAuth } from "../../lib/auth-context";
import { useDoc } from "../../hooks/useCollection";
import { getEmpresa } from "../../services/firestore";
import { initials } from "../../lib/format";

/**
 * Shell del portal empresa. Carga UNA vez los datos de la
 * empresa logueada (no cambian seguido) y los pasa al outlet
 * via context de outlet — así cada página los recibe sin
 * volver a fetchear.
 *
 *   const { empresa, user } = useOutletContext();
 */
export default function EmpresaLayout() {
  const { user, logout } = useAuth();
  const [navOpen, setNavOpen] = useState(false);
  const location = useLocation();

  // Cargamos los datos de la empresa una vez
  const {
    data: empresa,
    loading,
    error,
  } = useDoc(() => getEmpresa(user?.empresaId), [user?.empresaId]);

  // Cerrar drawer al navegar
  useEffect(() => {
    setNavOpen(false);
  }, [location.pathname]);

  // Body scroll lock cuando drawer abierto
  useEffect(() => {
    if (!navOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [navOpen]);

  if (loading) {
    return (
      <div className="emp-loading" aria-busy="true">
        Cargando portal…
      </div>
    );
  }
  if (error || !empresa) {
    return (
      <div className="emp-error">
        <h2>No pudimos cargar tu empresa</h2>
        <p>
          Si seguís viendo este error, contactá a Fundares con tu correo:
          <strong> {user?.correo}</strong>
        </p>
        <button className="btn btn--primary" onClick={logout}>
          Salir
        </button>
      </div>
    );
  }

  const display = user?.nombre?.trim() || user?.correo || "Usuario";

  return (
    <div className={`emp-shell${navOpen ? " is-nav-open" : ""}`}>
      <EmpresaSidebar empresa={empresa} onNavigate={() => setNavOpen(false)} />
      <button
        type="button"
        className="emp-backdrop"
        aria-label="Cerrar navegación"
        onClick={() => setNavOpen(false)}
      />
      <div className="emp-main">
        <header className="emp-topbar">
          <button
            type="button"
            className="emp-nav-toggle"
            aria-label="Abrir navegación"
            onClick={() => setNavOpen((v) => !v)}
          >
            <Menu size={20} />
          </button>
          <div className="emp-topbar-title">
            <span className="emp-topbar-eyebrow">Portal empresa</span>
            <span className="emp-topbar-name">{empresa.nombre}</span>
          </div>
          <div className="emp-topbar-actions">
            <div className="emp-user">
              <div className="emp-user-avatar" aria-hidden>
                {initials(display)}
              </div>
              <div className="emp-user-meta">
                <span className="emp-user-name">{display}</span>
                <span className="emp-user-role">Cuenta empresa</span>
              </div>
            </div>
            <button type="button" className="emp-logout" onClick={logout}>
              <LogOut size={16} />
              <span>Salir</span>
            </button>
          </div>
        </header>
        <main className="emp-content">
          {/* Pasamos empresa y user al outlet para evitar refetch */}
          <Outlet context={{ empresa, user }} />
        </main>
      </div>
    </div>
  );
}
