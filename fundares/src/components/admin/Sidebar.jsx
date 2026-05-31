import { NavLink, Link } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  Package,
  Users,
  IdCard,
  FileText,
} from "lucide-react";
import Isotipo from "../brand/Isotipo";

/**
 * Sidebar del admin alineado con la spec:
 *   /admin                  → Métricas globales (home)
 *   /admin/empresas         → CRUD empresas + sucursales
 *   /admin/materiales       → CRUD materiales
 *   /admin/recolectores     → CRUD recolectores + entregas
 *   /admin/cuentas-empresa  → CRUD usuarios con rol empresa
 *   /admin/informes-empresa → CRUD reportes
 */
const NAV_ITEMS = [
  {
    to: "/admin",
    end: true,
    icon: LayoutDashboard,
    label: "Métricas globales",
  },
  { to: "/admin/empresas", icon: Building2, label: "Empresas" },
  { to: "/admin/materiales", icon: Package, label: "Materiales" },
  { to: "/admin/recolectores", icon: Users, label: "Recolectores" },
  { to: "/admin/cuentas-empresa", icon: IdCard, label: "Cuentas empresa" },
  { to: "/admin/informes-empresa", icon: FileText, label: "Informes empresa" },
];

export default function Sidebar({ onNavigate, badges = {} }) {
  return (
    <aside className="adm-sidebar" aria-label="Navegación principal">
      <Link to="/admin" className="adm-brand" onClick={onNavigate}>
        <span className="adm-brand-mark" aria-hidden>
          <Isotipo size={32} />
        </span>
        <span className="adm-brand-text">
          <span className="adm-brand-name">Fundares</span>
          <span className="adm-brand-tag">Reciclaje · Energía</span>
        </span>
      </Link>

      <nav className="adm-nav" aria-label="Secciones">
        {NAV_ITEMS.map(({ to, end, icon: Icon, label, badgeKey }) => {
          const badge = badgeKey ? badges[badgeKey] : null;
          return (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `adm-nav-item${isActive ? " is-active" : ""}`
              }
            >
              <Icon size={18} strokeWidth={2} aria-hidden />
              <span className="adm-nav-label">{label}</span>
              {badge ? <span className="adm-nav-badge">{badge}</span> : null}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
