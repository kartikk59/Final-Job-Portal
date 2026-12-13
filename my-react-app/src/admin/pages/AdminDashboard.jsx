import { useCallback, useEffect, useState } from "react";
import {
  Users,
  Building2,
  Briefcase,
  GraduationCap,
  FileCheck2,
  BookOpen,
  Award,
  Clock3,
  RefreshCw,
} from "lucide-react";
import { adminService } from "../services/adminService";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function AdminDashboard({ go }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    setError("");
    try {
      const response = await adminService.getDashboard();
      setData(response);
    } catch (err) {
      setError(err.message || "Could not load admin dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    adminService
      .getDashboard()
      .then((response) => {
        if (!active) return;
        setData(response);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Could not load admin dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = data?.stats || {};
  const recentUsers = data?.recentActivity?.users || [];
  const recentJobs = data?.recentActivity?.jobs || [];
  const recentResources = data?.recentActivity?.resources || [];

  const statCards = [
    {
      label: "Total Candidates",
      value: stats.totalCandidates ?? 0,
      sub: "Registered student accounts",
      icon: Users,
      onClick: () => go("/admin/users"),
    },
    {
      label: "Total Recruiters",
      value: stats.totalRecruiters ?? 0,
      sub: `${stats.pendingRecruiters ?? 0} pending verification`,
      icon: Building2,
      onClick: () => go("/admin/recruiters"),
    },
    {
      label: "Total Jobs",
      value: stats.totalJobs ?? 0,
      sub: "Full-time, part-time & contract",
      icon: Briefcase,
      onClick: () => go("/admin/jobs"),
    },
    {
      label: "Total Internships",
      value: stats.totalInternships ?? 0,
      sub: "Campus internship openings",
      icon: GraduationCap,
      onClick: () => go("/admin/jobs"),
    },
    {
      label: "Total Applications",
      value: stats.totalApplications ?? 0,
      sub: "Submitted across all listings",
      icon: FileCheck2,
    },
    {
      label: "Total Resources",
      value: stats.totalResources ?? 0,
      sub: "PrepZone notes & study links",
      icon: BookOpen,
      onClick: () => go("/admin/resources"),
    },
    {
      label: "Pending Recruiters",
      value: stats.pendingRecruiters ?? 0,
      sub: "Awaiting admin verification",
      icon: Clock3,
      onClick: () => go("/admin/recruiters"),
    },
    {
      label: "Mentors / Experts",
      value: stats.totalExperts ?? 0,
      sub: "Available in mentorship directory",
      icon: Award,
    },
  ];

  return (
    <>
      <section className="admin-glass-card">
        <div className="admin-page-head">
          <div>
            <span className="admin-eyebrow">Platform Overview</span>
            <h1>Admin Dashboard</h1>
            <p>Live CareerHub metrics and recent platform activity from MongoDB.</p>
          </div>
          <button type="button" className="admin-btn" onClick={() => loadDashboard(true)} disabled={loading}>
            <RefreshCw size={14} />
            <span>{loading ? "Refreshing..." : "Refresh"}</span>
          </button>
        </div>
      </section>

      {loading ? (
        <div className="admin-state-box">
          <h3>Loading dashboard analytics...</h3>
          <p>Fetching live platform counts and recent activity.</p>
        </div>
      ) : error ? (
        <div className="admin-state-box admin-state-error">
          <h3>Unable to load dashboard</h3>
          <p>{error}</p>
          <button type="button" className="admin-btn admin-btn-primary" onClick={() => loadDashboard(true)}>
            Try Again
          </button>
        </div>
      ) : (
        <>
          <section className="admin-stats-grid" aria-label="Platform Statistics">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <article
                  key={card.label}
                  className={`admin-stat-card ${card.onClick ? "clickable" : ""}`}
                  onClick={card.onClick}
                  role={card.onClick ? "button" : undefined}
                  tabIndex={card.onClick ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (card.onClick && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      card.onClick();
                    }
                  }}
                >
                  <div className="admin-stat-top">
                    <span className="admin-stat-label">{card.label}</span>
                    <span className="admin-stat-icon">
                      <Icon size={18} />
                    </span>
                  </div>
                  <div className="admin-stat-value">{card.value}</div>
                  <div className="admin-stat-sub">{card.sub}</div>
                </article>
              );
            })}
          </section>

          <section className="admin-activity-grid" aria-label="Recent Activity">
            <article className="admin-activity-card">
              <div className="admin-activity-head">
                <h2>Recently Registered Users</h2>
                <button type="button" className="admin-link-btn" onClick={() => go("/admin/users")}>
                  View all →
                </button>
              </div>
              {recentUsers.length === 0 ? (
                <p style={{ margin: 0, fontSize: 13, color: "#69717c" }}>No recent user registrations.</p>
              ) : (
                <ul className="admin-activity-list">
                  {recentUsers.map((u) => (
                    <li key={u.id || u._id} className="admin-activity-item">
                      <div>
                        <strong>{u.name}</strong>
                        <span>
                          {u.role} • {u.email}
                        </span>
                      </div>
                      <span className="admin-activity-date">{formatDate(u.createdAt)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <article className="admin-activity-card">
              <div className="admin-activity-head">
                <h2>Recent Jobs &amp; Internships</h2>
                <button type="button" className="admin-link-btn" onClick={() => go("/admin/jobs")}>
                  Manage →
                </button>
              </div>
              {recentJobs.length === 0 ? (
                <p style={{ margin: 0, fontSize: 13, color: "#69717c" }}>No recent job postings.</p>
              ) : (
                <ul className="admin-activity-list">
                  {recentJobs.map((job) => (
                    <li key={job._id} className="admin-activity-item">
                      <div>
                        <strong>{job.title}</strong>
                        <span>
                          {job.companyName} • {job.employmentType}
                        </span>
                      </div>
                      <span className="admin-activity-date">{formatDate(job.createdAt)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <article className="admin-activity-card">
              <div className="admin-activity-head">
                <h2>Recently Uploaded Resources</h2>
                <button type="button" className="admin-link-btn" onClick={() => go("/admin/resources")}>
                  Manage →
                </button>
              </div>
              {recentResources.length === 0 ? (
                <p style={{ margin: 0, fontSize: 13, color: "#69717c" }}>No recent resources uploaded.</p>
              ) : (
                <ul className="admin-activity-list">
                  {recentResources.map((res) => (
                    <li key={res._id} className="admin-activity-item">
                      <div>
                        <strong>{res.title}</strong>
                        <span>
                          {res.category} • {res.contributorName || "Community"}
                        </span>
                      </div>
                      <span className="admin-activity-date">{formatDate(res.createdAt)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </section>
        </>
      )}
    </>
  );
}
