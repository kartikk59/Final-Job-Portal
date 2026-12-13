import { NavLink } from "react-router-dom";
import {
  BookOpen,
  Briefcase,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const NAV_ITEMS = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/jobs", label: "Jobs & Internships", icon: Briefcase },
  { to: "/admin/recruiters", label: "Recruiters", icon: ShieldCheck },
  { to: "/admin/resources", label: "Resources", icon: BookOpen },
];

export default function AdminLayout({ go, children }) {
  const { user, logout } = useAuth();

  async function handleLogout() {
    try {
      await logout();
    } finally {
      go("/");
    }
  }

  return (
    <div className="adm-shell">
      <header className="adm-nav-wrap">
        <div className="adm-nav">
          <button
            type="button"
            className="adm-brand"
            onClick={() => go("/admin")}
          >
            <span className="adm-brand-logo">
              <i>◐</i>Career<span>Hub</span>
            </span>
            <span className="adm-portal-pill">Admin</span>
          </button>

          <nav className="adm-nav-links" aria-label="Admin navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={Boolean(item.end)}
                  className={({ isActive }) =>
                    `adm-nav-link${isActive ? " active" : ""}`
                  }
                >
                  <Icon size={15} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="adm-account">
            <div className="adm-user-pill">
              <div className="adm-user-avatar">
                {user?.name?.[0]?.toUpperCase() || "A"}
              </div>
              <span>{user?.name?.split(" ")[0] || "Admin"}</span>
            </div>
            <button
              type="button"
              className="adm-logout-btn"
              onClick={handleLogout}
            >
              <LogOut size={14} />
              <span>Log out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="adm-main">{children}</main>
    </div>
  );
}
