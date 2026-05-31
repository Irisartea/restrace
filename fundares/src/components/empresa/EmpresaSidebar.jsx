import { NavLink, Link } from "react-router-dom";
import {
  LayoutDashboard,
  BarChart3,
  FileText,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import Isotipo from "../brand/Isotipo";

const NAV_ITEMS = [
  { to: "/empresa", end: true, icon: LayoutDashboard, label: "Dashboard" },
  { to: "/empresa/reportes", icon: BarChart3, label: "Reportes" },
  { to: "/empresa/informes", icon: FileText, label: "Informes" },
  { to: "/empresa/edu-ai", icon: Sparkles, label: "Edu AI" },
  { to: "/empresa/ranking", icon: TrendingUp, label: "Ranking" },
];

export default function EmpresaSidebar({ empresa, onNavigate }) {
  return (
    <aside className="emp-sidebar" aria-label="Navegación portal empresa">
      <Link to="/empresa" className="emp-brand" onClick={onNavigate}>
        <span className="emp-brand-mark" aria-hidden>
          <Isotipo size={32} />
        </span>
        <span className="emp-brand-text">
          <span className="emp-brand-name">Fundares</span>
          <span className="emp-brand-tag">Portal empresa</span>
        </span>
      </Link>

      {empresa && (
        <div className="emp-company">
          <span className="emp-company-eyebrow">Mi empresa</span>
          <span className="emp-company-name">{empresa.nombre}</span>
          <span className="emp-company-meta">
            {empresa.rubro} · {empresa.ciudad}
          </span>
        </div>
      )}

      <nav className="emp-nav" aria-label="Secciones">
        {NAV_ITEMS.map(({ to, end, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `emp-nav-item${isActive ? " is-active" : ""}`
            }
          >
            <Icon size={18} strokeWidth={2} aria-hidden />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="emp-foot">
        <span className="emp-foot-text">
          ¿Necesitás ayuda?
          <br />
          <a href="mailto:contacto@fundaressantacruz.org">
            contacto@fundares.org
          </a>
        </span>
      </div>
    </aside>
  );
}
