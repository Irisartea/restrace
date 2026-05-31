import { Menu, Bell, Search, LogOut } from "lucide-react";
import { useAuth } from "../../lib/auth-context";
import { initials } from "../../lib/format";

export default function Topbar({ onToggleNav }) {
  const { user, logout } = useAuth();
  const display = user?.nombre?.trim() || user?.correo || "Administrador";

  return (
    <header className="adm-topbar">
      <button
        type="button"
        className="adm-nav-toggle"
        aria-label="Abrir navegación"
        onClick={onToggleNav}
      >
        <Menu size={20} />
      </button>

      <div className="adm-search">
        <Search size={16} aria-hidden />
        <input
          type="search"
          placeholder="Buscar empresa, recolector o registro…"
          aria-label="Buscar"
        />
        <kbd className="adm-search-kbd" aria-hidden>
          ⌘K
        </kbd>
      </div>

      <div className="adm-topbar-actions">
        <button type="button" className="adm-bell" aria-label="Notificaciones">
          <Bell size={18} />
          <span className="adm-bell-dot" aria-hidden />
        </button>

        <div className="adm-user" title={user?.correo}>
          <div className="adm-user-avatar" aria-hidden>
            {initials(display)}
          </div>
          <div className="adm-user-meta">
            <span className="adm-user-name">{display}</span>
            <span className="adm-user-role">Administradora</span>
          </div>
        </div>

        <button type="button" className="adm-logout" onClick={logout}>
          <LogOut size={16} aria-hidden />
          <span>Salir</span>
        </button>
      </div>
    </header>
  );
}
