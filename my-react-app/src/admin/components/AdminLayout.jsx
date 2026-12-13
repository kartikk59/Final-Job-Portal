import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  UserCheck,
  BookOpen,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import "../admin.css";

const NAV_ITEMS = [
  { path: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { path: "/admin/users", label: "Users", icon: Users },
  { path: "/admin/jobs", label: "Jobs & Internships", icon: Briefcase },
  { path: "/admin/recruiters", label: "Recruiters", icon: UserCheck },
  { path: "/admin/resources", label: "Resources", icon: BookOpen },
];

export default function AdminLayout({ currentPath, go, children }) {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  async function handleLogout() {
    try {
      await logout();
    } finally {
      go("/login");
    }
  }

  function handleNav(path) {
    setMobileMenuOpen(false);
    go(path);
  }

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div className="admin-header-left">
          <button
            type="button"
            className="admin-mobile-menu-btn"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>

          <button type="button" className="admin-brand" onClick={() => handleNav("/admin")}>
            <i className="admin-brand-dot">◐</i>
            Career<span>Hub</span>
          </button>

          <span className="admin-portal-tag">Admin Portal</span>
        </div>

        <div className="admin-header-right">
          <div className="admin-user-chip">
            <div className="admin-user-avatar">{user?.name?.[0]?.toUpperCase() || "A"}</div>
            <div className="admin-user-meta">
              <strong>{user?.name || "Administrator"}</strong>
              <small>{user?.email || "admin"}</small>
            </div>
          </div>

          <button type="button" className="admin-logout-btn" onClick={handleLogout}>
            <LogOut size={15} />
            <span className="admin-logout-label">Logout</span>
          </button>
        </div>
      </header>

      <div className="admin-body">
        <aside className={`admin-sidebar ${mobileMenuOpen ? "open" : ""}`} aria-label="Admin Navigation">
          <span className="admin-nav-heading">Moderation &amp; Control</span>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentPath === item.path;
            return (
              <button
                key={item.path}
                type="button"
                className={`admin-nav-link ${active ? "active" : ""}`}
                onClick={() => handleNav(item.path)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="admin-sidebar-footer">
            <button type="button" className="admin-nav-link" onClick={() => handleNav("/")}>
              <ExternalLink size={16} />
              <span>Public Home</span>
            </button>
          </div>
        </aside>

        <main className="admin-main">{children}</main>
      </div>
    </div>
  );
}
