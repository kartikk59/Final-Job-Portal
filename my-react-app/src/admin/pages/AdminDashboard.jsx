import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  Briefcase,
  FileCheck2,
  GraduationCap,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { adminService } from "../services/adminService";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await adminService.getDashboard();
      setData(res);
    } catch (err) {
      setError(err.message || "Could not load admin dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    adminService
      .getDashboard()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Could not load admin dashboard.");
        }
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
      icon: Users,
    },
    {
      label: "Total Recruiters",
      value: stats.totalRecruiters ?? 0,
      hint:
        stats.pendingRecruiters > 0
          ? `${stats.pendingRecruiters} pending verification`
          : "All verified",
      icon: ShieldCheck,
    },
    {
      label: "Total Jobs",
      value: stats.totalJobs ?? 0,
      icon: Briefcase,
    },
    {
      label: "Total Internships",
      value: stats.totalInternships ?? 0,
      icon: GraduationCap,
    },
    {
      label: "Total Applications",
      value: stats.totalApplications ?? 0,
      icon: FileCheck2,
    },
    {
      label: "Total Resources",
      value: stats.totalResources ?? 0,
      icon: BookOpen,
    },
    {
      label: "Mentors / Experts",
      value: stats.totalExperts ?? 0,
      icon: UserCheck,
    },
  ];

  return (
    <>
      <section className="adm-card">
        <div className="adm-page-head">
          <div>
            <span className="adm-eyebrow">Admin Overview</span>
            <h1 className="adm-title">CareerHub Control Center</h1>
            <p className="adm-subtitle">
              Monitor live platform counts, recent registrations, posted
              opportunities, and shared resources.
            </p>
          </div>
          {stats.pendingRecruiters > 0 && (
            <Link to="/admin/recruiters" className="adm-btn adm-btn-primary">
              <ShieldCheck size={15} />
              <span>Review {stats.pendingRecruiters} Pending Recruiters</span>
            </Link>
          )}
        </div>
      </section>

      {error && (
        <div className="adm-error-banner">
          <span>{error}</span>
          <button
            type="button"
            className="adm-btn adm-btn-soft"
            onClick={loadDashboard}
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="adm-card">
          <div className="adm-state-box">Loading dashboard metrics...</div>
        </div>
      ) : (
        <>
          <section className="adm-stats-grid" aria-label="Platform statistics">
            {statCards.map((item) => {
              const Icon = item.icon;
              return (
                <div className="adm-stat-card" key={item.label}>
                  <div>
                    <div className="adm-stat-label">{item.label}</div>
                    <div className="adm-stat-value">{item.value}</div>
                    {item.hint && (
                      <div className="adm-stat-hint">{item.hint}</div>
                    )}
                  </div>
                  <div className="adm-stat-icon">
                    <Icon size={22} />
                  </div>
                </div>
              );
            })}
          </section>

          <section className="adm-activity-grid" aria-label="Recent activity">
            <div className="adm-card">
              <div className="adm-section-head">
                <h2>Recent Users</h2>
                <Link to="/admin/users" className="adm-link-btn">
                  View all
                </Link>
              </div>
              {recentUsers.length === 0 ? (
                <div className="adm-state-box">No users registered yet.</div>
              ) : (
                <div className="adm-activity-list">
                  {recentUsers.map((u) => (
                    <div className="adm-activity-item" key={u.id}>
                      <div className="adm-activity-main">
                        <strong>{u.name}</strong>
                        <span>
                          {u.role} · {u.email}
                        </span>
                      </div>
                      <span className="adm-activity-date">
                        {formatDate(u.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="adm-card">
              <div className="adm-section-head">
                <h2>Recent Jobs &amp; Internships</h2>
                <Link to="/admin/jobs" className="adm-link-btn">
                  Moderate
                </Link>
              </div>
              {recentJobs.length === 0 ? (
                <div className="adm-state-box">No opportunities posted yet.</div>
              ) : (
                <div className="adm-activity-list">
                  {recentJobs.map((job) => (
                    <div className="adm-activity-item" key={job._id}>
                      <div className="adm-activity-main">
                        <strong>{job.title}</strong>
                        <span>
                          {job.companyName} · {job.employmentType}
                        </span>
                      </div>
                      <span className="adm-activity-date">
                        {formatDate(job.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="adm-card">
              <div className="adm-section-head">
                <h2>Recent Resources</h2>
                <Link to="/admin/resources" className="adm-link-btn">
                  Manage
                </Link>
              </div>
              {recentResources.length === 0 ? (
                <div className="adm-state-box">No resources uploaded yet.</div>
              ) : (
                <div className="adm-activity-list">
                  {recentResources.map((resItem) => (
                    <div className="adm-activity-item" key={resItem._id}>
                      <div className="adm-activity-main">
                        <strong>{resItem.title}</strong>
                        <span>
                          {resItem.category} · {resItem.contributorName}
                        </span>
                      </div>
                      <span className="adm-activity-date">
                        {formatDate(resItem.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </>
  );
}
