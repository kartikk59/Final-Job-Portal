import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Eye, Search, X, XCircle } from "lucide-react";
import { adminService } from "../services/adminService";
import ConfirmModal from "../components/ConfirmModal";

const STATUS_TABS = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
];

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

export default function AdminRecruiters() {
  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedRecruiter, setSelectedRecruiter] = useState(null);
  const [pendingDecision, setPendingDecision] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadRecruiters = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await adminService.getRecruiters({
        search,
        status: statusFilter,
      });
      setRecruiters(res.recruiters || []);
    } catch (err) {
      setError(err.message || "Could not load recruiters.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadRecruiters();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadRecruiters]);

  const applyVerification = async (recruiter, status) => {
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await adminService.updateRecruiterVerification(
        recruiter.id,
        status
      );
      setRecruiters((prev) => {
        if (statusFilter !== "all" && statusFilter !== status) {
          return prev.filter((r) => r.id !== recruiter.id);
        }
        return prev.map((r) => (r.id === recruiter.id ? res.recruiter : r));
      });
      if (selectedRecruiter?.id === recruiter.id) {
        setSelectedRecruiter(res.recruiter);
      }
      setNotice(res.message || "Recruiter verification updated.");
      setPendingDecision(null);
    } catch (err) {
      setError(err.message || "Could not update recruiter verification.");
      setPendingDecision(null);
    } finally {
      setBusy(false);
    }
  };

  const emptyMessage =
    statusFilter === "pending"
      ? "No pending recruiters."
      : statusFilter === "approved"
      ? "No approved recruiters."
      : statusFilter === "rejected"
      ? "No rejected recruiters."
      : "No recruiters found.";

  return (
    <>
      <section className="adm-card">
        <div className="adm-page-head">
          <div>
            <span className="adm-eyebrow">Trust &amp; Verification</span>
            <h1 className="adm-title">Recruiter Verification</h1>
            <p className="adm-subtitle">
              Review newly registered recruiter accounts and approve or reject
              their ability to post jobs and internships.
            </p>
          </div>
          <span className="adm-badge adm-badge-orange">
            {recruiters.length}{" "}
            {recruiters.length === 1 ? "recruiter" : "recruiters"}
          </span>
        </div>

        <div className="adm-filters">
          <div className="adm-search-wrap">
            <Search size={16} className="adm-search-icon" />
            <input
              type="text"
              className="adm-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by recruiter name, email, or organization..."
            />
          </div>

          <div className="adm-tabs" role="tablist" aria-label="Verification status">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`adm-tab-btn${
                  statusFilter === tab.id ? " active" : ""
                }`}
                onClick={() => setStatusFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {notice && <div className="adm-success-banner">{notice}</div>}
      {error && <div className="adm-error-banner">{error}</div>}

      <section className="adm-card">
        {loading ? (
          <div className="adm-state-box">Loading recruiters...</div>
        ) : recruiters.length === 0 ? (
          <div className="adm-state-box">{emptyMessage}</div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Recruiter</th>
                  <th>Company / Organization</th>
                  <th>Registered</th>
                  <th>Verification Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recruiters.map((item) => {
                  const status = item.recruiterVerificationStatus || "approved";
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="adm-cell-primary">{item.name}</div>
                        <div className="adm-cell-sub">{item.email}</div>
                      </td>
                      <td>
                        {item.currentOrganization || item.college || "—"}
                      </td>
                      <td>{formatDate(item.createdAt)}</td>
                      <td>
                        <span
                          className={`adm-badge ${
                            status === "approved"
                              ? "adm-badge-green"
                              : status === "rejected"
                              ? "adm-badge-red"
                              : "adm-badge-amber"
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                      <td>
                        <div className="adm-actions">
                          <button
                            type="button"
                            className="adm-btn adm-btn-neutral"
                            onClick={() => setSelectedRecruiter(item)}
                          >
                            <Eye size={13} />
                            <span>View</span>
                          </button>
                          {status !== "approved" && (
                            <button
                              type="button"
                              className="adm-btn adm-btn-success"
                              disabled={busy}
                              onClick={() => applyVerification(item, "approved")}
                            >
                              <CheckCircle2 size={13} />
                              <span>Approve</span>
                            </button>
                          )}
                          {status !== "rejected" && (
                            <button
                              type="button"
                              className="adm-btn adm-btn-danger"
                              disabled={busy}
                              onClick={() =>
                                setPendingDecision({
                                  recruiter: item,
                                  status: "rejected",
                                })
                              }
                            >
                              <XCircle size={13} />
                              <span>Reject</span>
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
        )}
      </section>

      {selectedRecruiter && (
        <div
          className="adm-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedRecruiter(null);
            }
          }}
        >
          <div className="adm-modal" role="dialog" aria-modal="true">
            <div className="adm-modal-head">
              <h3>Recruiter Details</h3>
              <button
                type="button"
                className="adm-modal-close"
                onClick={() => setSelectedRecruiter(null)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <div className="adm-modal-body">
              <div className="adm-detail-grid">
                <div className="adm-detail-item">
                  <span>Name</span>
                  <p>{selectedRecruiter.name}</p>
                </div>
                <div className="adm-detail-item">
                  <span>Email</span>
                  <p>{selectedRecruiter.email}</p>
                </div>
                <div className="adm-detail-item">
                  <span>Company / Organisation</span>
                  <p>
                    {selectedRecruiter.currentOrganization ||
                      selectedRecruiter.college ||
                      "Not provided"}
                  </p>
                </div>
                <div className="adm-detail-item">
                  <span>Verification Status</span>
                  <p style={{ textTransform: "capitalize" }}>
                    {selectedRecruiter.recruiterVerificationStatus || "approved"}
                  </p>
                </div>
                <div className="adm-detail-item">
                  <span>Account Status</span>
                  <p>{selectedRecruiter.isActive ? "Active" : "Deactivated"}</p>
                </div>
                <div className="adm-detail-item">
                  <span>Registered On</span>
                  <p>{formatDate(selectedRecruiter.createdAt)}</p>
                </div>
              </div>
            </div>
            <div className="adm-modal-actions">
              <button
                type="button"
                className="adm-btn adm-btn-neutral"
                onClick={() => setSelectedRecruiter(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(pendingDecision)}
        title="Reject Recruiter Verification"
        message={`Reject recruiter verification for ${pendingDecision?.recruiter?.name} (${pendingDecision?.recruiter?.email})? They will be blocked from posting new jobs or internships.`}
        confirmLabel="Reject Recruiter"
        confirmVariant="danger"
        busy={busy}
        onConfirm={() =>
          applyVerification(pendingDecision.recruiter, pendingDecision.status)
        }
        onCancel={() => setPendingDecision(null)}
      />
    </>
  );
}
