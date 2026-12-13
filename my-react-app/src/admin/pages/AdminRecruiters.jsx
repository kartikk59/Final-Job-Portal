import { useCallback, useEffect, useState } from "react";
import { Search, Eye, CheckCircle2, XCircle, X, RefreshCw } from "lucide-react";
import { adminService } from "../services/adminService";
import { useToast } from "../../integrated/components/common/Toast";

const STATUS_TABS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
];

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function getStatusBadgeClass(status) {
  if (status === "approved") return "admin-badge-green";
  if (status === "rejected") return "admin-badge-red";
  return "admin-badge-amber";
}

export default function AdminRecruiters() {
  const { showToast } = useToast();

  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedRecruiter, setSelectedRecruiter] = useState(null);
  const [updatingId, setUpdatingId] = useState("");

  const fetchRecruiters = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await adminService.getRecruiters({
        status: statusFilter,
        search: search.trim(),
      });
      setRecruiters(response.recruiters || []);
    } catch (err) {
      setError(err.message || "Could not load recruiters.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRecruiters();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchRecruiters]);

  async function handleVerification(recruiter, nextStatus) {
    const id = recruiter.id || recruiter._id;
    setUpdatingId(id);
    try {
      const response = await adminService.updateRecruiterVerification(id, nextStatus);
      const updated = response.recruiter;
      setRecruiters((prev) => {
        if (statusFilter !== "all" && statusFilter !== nextStatus) {
          return prev.filter((item) => (item.id || item._id) !== id);
        }
        return prev.map((item) => ((item.id || item._id) === id ? updated : item));
      });
      if (selectedRecruiter && (selectedRecruiter.id || selectedRecruiter._id) === id) {
        setSelectedRecruiter(updated);
      }
      showToast(response.message || "Recruiter verification updated.", "success");
    } catch (err) {
      showToast(err.message || "Could not update recruiter verification.", "error");
    } finally {
      setUpdatingId("");
    }
  }

  return (
    <>
      <section className="admin-glass-card">
        <div className="admin-page-head">
          <div>
            <span className="admin-eyebrow">Verification Queue</span>
            <h1>Recruiter Verification</h1>
            <p>Review newly registered recruiter accounts and approve or reject job-posting access.</p>
          </div>
          <button type="button" className="admin-btn" onClick={fetchRecruiters} disabled={loading}>
            <RefreshCw size={14} />
            <span>Refresh</span>
          </button>
        </div>

        <div className="admin-toolbar" style={{ marginTop: 18 }}>
          <div className="admin-pill-tabs" role="tablist" aria-label="Filter recruiters by verification status">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab.key}
                className={`admin-pill-tab ${statusFilter === tab.key ? "active" : ""}`}
                onClick={() => setStatusFilter(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="admin-search-box" style={{ maxWidth: 340 }}>
            <Search size={15} className="admin-search-icon" />
            <input
              type="search"
              className="admin-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search recruiter name, email, or org..."
              aria-label="Search recruiters"
            />
          </div>
        </div>
      </section>

      {loading ? (
        <div className="admin-state-box">
          <h3>Loading recruiters...</h3>
          <p>Checking recruiter verification records.</p>
        </div>
      ) : error ? (
        <div className="admin-state-box admin-state-error">
          <h3>Could not load recruiters</h3>
          <p>{error}</p>
          <button type="button" className="admin-btn admin-btn-primary" onClick={fetchRecruiters}>
            Retry
          </button>
        </div>
      ) : recruiters.length === 0 ? (
        <div className="admin-state-box">
          <h3>{statusFilter === "pending" ? "No pending recruiters." : "No recruiters found."}</h3>
          <p>
            {statusFilter === "pending"
              ? "All newly registered recruiter requests have been reviewed."
              : "Try adjusting your search or selecting another verification filter."}
          </p>
        </div>
      ) : (
        <section className="admin-glass-card" style={{ padding: 16 }}>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Recruiter</th>
                  <th>Company / Organisation</th>
                  <th>Registered</th>
                  <th>Verification Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recruiters.map((recruiter) => {
                  const id = recruiter.id || recruiter._id;
                  const status = recruiter.recruiterVerificationStatus || "approved";
                  const busy = updatingId === id;

                  return (
                    <tr key={id}>
                      <td>
                        <div className="admin-cell-main">{recruiter.name}</div>
                        <div className="admin-cell-sub">{recruiter.email}</div>
                      </td>
                      <td>
                        <div className="admin-cell-main" style={{ fontWeight: 600 }}>
                          {recruiter.currentOrganization || recruiter.college || "—"}
                        </div>
                        {recruiter.currentTitle && (
                          <div className="admin-cell-sub">{recruiter.currentTitle}</div>
                        )}
                      </td>
                      <td>{formatDate(recruiter.createdAt)}</td>
                      <td>
                        <span className={`admin-badge ${getStatusBadgeClass(status)}`}>{status}</span>
                      </td>
                      <td>
                        <div className="admin-actions">
                          <button type="button" className="admin-btn" onClick={() => setSelectedRecruiter(recruiter)}>
                            <Eye size={14} />
                            <span>View</span>
                          </button>

                          {status !== "approved" && (
                            <button
                              type="button"
                              className="admin-btn admin-btn-success"
                              disabled={busy}
                              onClick={() => handleVerification(recruiter, "approved")}
                            >
                              <CheckCircle2 size={14} />
                              <span>{busy ? "Updating..." : "Approve"}</span>
                            </button>
                          )}

                          {status !== "rejected" && (
                            <button
                              type="button"
                              className="admin-btn admin-btn-danger"
                              disabled={busy}
                              onClick={() => handleVerification(recruiter, "rejected")}
                            >
                              <XCircle size={14} />
                              <span>{busy ? "Updating..." : "Reject"}</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {selectedRecruiter && (
        <div
          className="admin-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedRecruiter(null);
          }}
        >
          <div className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="recruiter-detail-title">
            <div className="admin-modal-head">
              <div>
                <span className="admin-eyebrow">Recruiter Profile</span>
                <h2 id="recruiter-detail-title">{selectedRecruiter.name}</h2>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setSelectedRecruiter(null)}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <div className="admin-modal-body">
              <div className="admin-detail-grid">
                <div className="admin-detail-item">
                  <span>Email</span>
                  <strong>{selectedRecruiter.email}</strong>
                </div>
                <div className="admin-detail-item">
                  <span>Verification Status</span>
                  <strong style={{ textTransform: "capitalize" }}>
                    {selectedRecruiter.recruiterVerificationStatus || "approved"}
                  </strong>
                </div>
                <div className="admin-detail-item">
                  <span>Organisation / College</span>
                  <strong>{selectedRecruiter.currentOrganization || selectedRecruiter.college || "—"}</strong>
                </div>
                <div className="admin-detail-item">
                  <span>Registration Date</span>
                  <strong>{formatDate(selectedRecruiter.createdAt)}</strong>
                </div>
                <div className="admin-detail-item">
                  <span>Account Status</span>
                  <strong>{selectedRecruiter.isActive !== false ? "Active" : "Deactivated"}</strong>
                </div>
                <div className="admin-detail-item">
                  <span>Phone</span>
                  <strong>{selectedRecruiter.phone || "Not provided"}</strong>
                </div>
              </div>
            </div>

            <div className="admin-modal-foot">
              {(selectedRecruiter.recruiterVerificationStatus || "approved") !== "approved" && (
                <button
                  type="button"
                  className="admin-btn admin-btn-success"
                  disabled={updatingId === (selectedRecruiter.id || selectedRecruiter._id)}
                  onClick={() => handleVerification(selectedRecruiter, "approved")}
                >
                  <CheckCircle2 size={14} />
                  <span>Approve Recruiter</span>
                </button>
              )}
              {(selectedRecruiter.recruiterVerificationStatus || "approved") !== "rejected" && (
                <button
                  type="button"
                  className="admin-btn admin-btn-danger"
                  disabled={updatingId === (selectedRecruiter.id || selectedRecruiter._id)}
                  onClick={() => handleVerification(selectedRecruiter, "rejected")}
                >
                  <XCircle size={14} />
                  <span>Reject Recruiter</span>
                </button>
              )}
              <button
                type="button"
                className="admin-btn admin-btn-primary"
                onClick={() => setSelectedRecruiter(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
