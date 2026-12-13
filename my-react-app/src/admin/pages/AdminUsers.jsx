import { useCallback, useEffect, useState } from "react";
import { Eye, Search, UserCheck, UserX, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { adminService } from "../services/adminService";
import ConfirmModal from "../components/ConfirmModal";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedUser, setSelectedUser] = useState(null);
  const [pendingToggle, setPendingToggle] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await adminService.getUsers({
        search,
        role: roleFilter,
        status: statusFilter,
      });
      setUsers(res.users || []);
    } catch (err) {
      setError(err.message || "Could not load users.");
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadUsers();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadUsers]);

  const handleConfirmToggle = async () => {
    if (!pendingToggle || submitting) return;
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      const nextStatus = !pendingToggle.isActive;
      const res = await adminService.updateUserStatus(
        pendingToggle.id,
        nextStatus
      );
      setUsers((prev) =>
        prev.map((u) => (u.id === pendingToggle.id ? res.user : u))
      );
      if (selectedUser?.id === pendingToggle.id) {
        setSelectedUser(res.user);
      }
      setNotice(res.message || "User status updated.");
      setPendingToggle(null);
    } catch (err) {
      setError(err.message || "Could not update account status.");
      setPendingToggle(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="adm-card">
        <div className="adm-page-head">
          <div>
            <span className="adm-eyebrow">Directory &amp; Access</span>
            <h1 className="adm-title">User Management</h1>
            <p className="adm-subtitle">
              Inspect registered accounts and safely deactivate or reactivate
              candidates and recruiters without deleting historical records.
            </p>
          </div>
          <span className="adm-badge adm-badge-orange">
            {users.length} {users.length === 1 ? "user" : "users"}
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
              placeholder="Search by name, email, or college..."
            />
          </div>

          <select
            className="adm-select"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            aria-label="Filter by role"
          >
            <option value="all">All Roles</option>
            <option value="candidate">Candidate</option>
            <option value="recruiter">Recruiter</option>
            <option value="admin">Admin</option>
          </select>

          <select
            className="adm-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by account status"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Deactivated</option>
          </select>
        </div>
      </section>

      {notice && <div className="adm-success-banner">{notice}</div>}
      {error && <div className="adm-error-banner">{error}</div>}

      <section className="adm-card">
        {loading ? (
          <div className="adm-state-box">Loading users...</div>
        ) : users.length === 0 ? (
          <div className="adm-state-box">No users found.</div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>College / Org</th>
                  <th>Status</th>
                  <th>Registered</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((item) => {
                  const isSelf = String(item.id) === String(currentUser?.id);
                  const isAdminRow = item.role === "admin";
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="adm-cell-primary">{item.name}</div>
                        <div className="adm-cell-sub">{item.email}</div>
                      </td>
                      <td>
                        <span
                          className={`adm-badge ${
                            item.role === "admin"
                              ? "adm-badge-orange"
                              : item.role === "recruiter"
                              ? "adm-badge-amber"
                              : "adm-badge-slate"
                          }`}
                        >
                          {item.role}
                        </span>
                      </td>
                      <td>{item.college || "—"}</td>
                      <td>
                        <span
                          className={`adm-badge ${
                            item.isActive ? "adm-badge-green" : "adm-badge-red"
                          }`}
                        >
                          {item.isActive ? "Active" : "Deactivated"}
                        </span>
                      </td>
                      <td>{formatDate(item.createdAt)}</td>
                      <td>
                        <div className="adm-actions">
                          <button
                            type="button"
                            className="adm-btn adm-btn-neutral"
                            onClick={() => setSelectedUser(item)}
                          >
                            <Eye size={13} />
                            <span>View</span>
                          </button>

                          {!isAdminRow && !isSelf ? (
                            item.isActive ? (
                              <button
                                type="button"
                                className="adm-btn adm-btn-danger"
                                onClick={() => setPendingToggle(item)}
                              >
                                <UserX size={13} />
                                <span>Deactivate</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="adm-btn adm-btn-success"
                                onClick={() => setPendingToggle(item)}
                              >
                                <UserCheck size={13} />
                                <span>Reactivate</span>
                              </button>
                            )
                          ) : (
                            <span className="adm-badge adm-badge-slate">
                              {isSelf ? "Current user" : "Protected"}
                            </span>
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

      {selectedUser && (
        <div
          className="adm-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedUser(null);
          }}
        >
          <div className="adm-modal" role="dialog" aria-modal="true">
            <div className="adm-modal-head">
              <h3>User Details</h3>
              <button
                type="button"
                className="adm-modal-close"
                onClick={() => setSelectedUser(null)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <div className="adm-modal-body">
              <div className="adm-detail-grid">
                <div className="adm-detail-item">
                  <span>Full Name</span>
                  <p>{selectedUser.name}</p>
                </div>
                <div className="adm-detail-item">
                  <span>Email</span>
                  <p>{selectedUser.email}</p>
                </div>
                <div className="adm-detail-item">
                  <span>Role</span>
                  <p style={{ textTransform: "capitalize" }}>
                    {selectedUser.role}
                  </p>
                </div>
                <div className="adm-detail-item">
                  <span>Account Status</span>
                  <p>{selectedUser.isActive ? "Active" : "Deactivated"}</p>
                </div>
                <div className="adm-detail-item">
                  <span>College / Organization</span>
                  <p>{selectedUser.college || "Not provided"}</p>
                </div>
                <div className="adm-detail-item">
                  <span>Registered On</span>
                  <p>{formatDate(selectedUser.createdAt)}</p>
                </div>
                {selectedUser.role === "recruiter" && (
                  <div className="adm-detail-item">
                    <span>Recruiter Verification</span>
                    <p style={{ textTransform: "capitalize" }}>
                      {selectedUser.recruiterVerificationStatus || "approved"}
                    </p>
                  </div>
                )}
                {selectedUser.location && (
                  <div className="adm-detail-item">
                    <span>Location</span>
                    <p>{selectedUser.location}</p>
                  </div>
                )}
                {selectedUser.headline && (
                  <div className="adm-detail-item full">
                    <span>Headline</span>
                    <p>{selectedUser.headline}</p>
                  </div>
                )}
              </div>
            </div>
            <div className="adm-modal-actions">
              <button
                type="button"
                className="adm-btn adm-btn-neutral"
                onClick={() => setSelectedUser(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(pendingToggle)}
        title={
          pendingToggle?.isActive
            ? "Deactivate User Account"
            : "Reactivate User Account"
        }
        message={
          pendingToggle?.isActive
            ? `Deactivate ${pendingToggle.name} (${pendingToggle.email})? They will be blocked from signing in or using protected features until reactivated.`
            : `Reactivate ${pendingToggle?.name} (${pendingToggle?.email})? They will regain access to their account.`
        }
        confirmLabel={pendingToggle?.isActive ? "Deactivate" : "Reactivate"}
        confirmVariant={pendingToggle?.isActive ? "danger" : "success"}
        busy={submitting}
        onConfirm={handleConfirmToggle}
        onCancel={() => setPendingToggle(null)}
      />
    </>
  );
}
