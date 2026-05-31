import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

/**
 * Shell del panel admin. En desktop el sidebar es fijo; en
 * mobile colapsa y se abre con un drawer + backdrop. Al cambiar
 * de ruta cerramos el drawer automáticamente.
 */
export default function AdminLayout() {
  const [navOpen, setNavOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setNavOpen(false);
  }, [location.pathname]);

  // Evitar scroll del body cuando el drawer está abierto en mobile
  useEffect(() => {
    if (!navOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [navOpen]);

  return (
    <div className={`adm-shell${navOpen ? " is-nav-open" : ""}`}>
      <Sidebar onNavigate={() => setNavOpen(false)} />
      <button
        type="button"
        className="adm-backdrop"
        aria-label="Cerrar navegación"
        onClick={() => setNavOpen(false)}
      />
      <div className="adm-main">
        <Topbar onToggleNav={() => setNavOpen((v) => !v)} />
        <main className="adm-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
