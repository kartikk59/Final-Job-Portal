import { useCallback, useEffect, useState } from "react";
import { Search, Eye, ShieldOff, ShieldCheck, X, RefreshCw } from "lucide-react";
import { adminService } from "../services/adminService";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../integrated/components/common/Toast";
import ConfirmModal from "../components/ConfirmModal";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedUser, setSelectedUser] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [updatingId, setUpdatingId] = useState("");

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await adminService.getUsers({
        search: search.trim(),
        role: roleFilter,
        status: statusFilter,
      });
      setUsers(response.users || []);
    } catch (err) {
      setError(err.message || "Could not load users.");
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  async function handleStatusChange(target, nextIsActive) {
    const targetId = target.id || target._id;
    setUpdatingId(targetId);
    try {
      const response = await adminService.updateUserStatus(targetId, nextIsActive);
      const updatedUser = response.user;
      setUsers((prev) =>
        prev.map((item) => ((item.id || item._id) === targetId ? updatedUser : item))
      );
      if (selectedUser && (selectedUser.id || selectedUser._id) === targetId) {
        setSelectedUser(updatedUser);
      }
      showToast(response.message || "User status updated.", "success");
      setConfirmTarget(null);
    } catch (err) {
      showToast(err.message || "Could not update user status.", "error");
    } finally {
      setUpdatingId("");
    }
  }

  return (
    <>
      <section className="admin-glass-card">
        <div className="admin-page-head">
          <div>
            <span className="admin-eyebrow">Account Administration</span>
            <h1>User Management</h1>
            <p>Browse registered users, inspect profile details, and deactivate or reactivate accounts.</p>
          </div>
          <button type="button" className="admin-btn" onClick={fetchUsers} disabled={loading}>
            <RefreshCw size={14} />
            <span>Refresh</span>
          </button>
        </div>

        <div className="admin-toolbar" style={{ marginTop: 18 }}>
          <div className="admin-search-box">
            <Search size={15} className="admin-search-icon" />
            <input
              type="search"
              className="admin-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, or college..."
              aria-label="Search users"
            />
          </div>

          <div className="admin-filters">
            <select
              className="admin-select"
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
              className="admin-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by account status"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Deactivated</option>
            </select>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="admin-state-box">
          <h3>Loading users...</h3>
          <p>Retrieving user accounts from CareerHub.</p>
        </div>
      ) : error ? (
        <div className="admin-state-box admin-state-error">
          <h3>Could not load users</h3>
          <p>{error}</p>
          <button type="button" className="admin-btn admin-btn-primary" onClick={fetchUsers}>
            Retry
          </button>
        </div>
      ) : users.length === 0 ? (
        <div className="admin-state-box">
          <h3>No users found.</h3>
          <p>Try adjusting your search query or role/status filters.</p>
        </div>
      ) : (
        <section className="admin-glass-card" style={{ padding: 16 }}>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>College / Org</th>
                  <th>Account Status</th>
                  <th>Registered</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const id = u.id || u._id;
                  const isSelf = String(id) === String(currentUser?.id || currentUser?._id);
                  const isAdminAccount = u.role === "admin";
                  const active = u.isActive !== false;
                  const busy = updatingId === id;

                  return (
                    <tr key={id}>
                      <td>
                        <div className="admin-cell-main">
                          {u.name} {isSelf && <span className="admin-badge admin-badge-orange">You</span>}
                        </div>
                        <div className="admin-cell-sub">{u.email}</div>
                      </td>
                      <td>
                        <span
                          className={`admin-badge ${
                            u.role === "admin"
                              ? "admin-badge-orange"
                              : u.role === "recruiter"
                              ? "admin-badge-blue"
                              : "admin-badge-slate"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td>{u.college || "—"}</td>
                      <td>
                        <span className={`admin-badge ${active ? "admin-badge-green" : "admin-badge-red"}`}>
                          {active ? "Active" : "Deactivated"}
                        </span>
                      </td>
                      <td>{formatDate(u.createdAt)}</td>
                      <td>
                        <div className="admin-actions">
                          <button type="button" className="admin-btn" onClick={() => setSelectedUser(u)}>
                            <Eye size={14} />
                            <span>View</span>
                          </button>

                          {!isSelf && !isAdminAccount && (
                            active ? (
                              <button
                                type="button"
                                className="admin-btn admin-btn-danger"
                                disabled={busy}
                                onClick={() => setConfirmTarget(u)}
                              >
                                <ShieldOff size={14} />
                                <span>{busy ? "Updating..." : "Deactivate"}</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="admin-btn admin-btn-success"
                                disabled={busy}
                                onClick={() => handleStatusChange(u, true)}
                              >
                                <ShieldCheck size={14} />
                                <span>{busy ? "Updating..." : "Reactivate"}</span>
                              </button>
                            )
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

      {selectedUser && (
        <div
          className="admin-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedUser(null);
          }}
        >
          <div className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="user-detail-title">
            <div className="admin-modal-head">
              <div>
                <span className="admin-eyebrow">User Details</span>
                <h2 id="user-detail-title">{selectedUser.name}</h2>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setSelectedUser(null)}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <div className="admin-modal-body">
              <div className="admin-detail-grid">
                <div className="admin-detail-item">
                  <span>Email</span>
                  <strong>{selectedUser.email}</strong>
                </div>
                <div className="admin-detail-item">
                  <span>Role</span>
                  <strong style={{ textTransform: "capitalize" }}>{selectedUser.role}</strong>
                </div>
                <div className="admin-detail-item">
                  <span>Account Status</span>
                  <strong>{selectedUser.isActive !== false ? "Active" : "Deactivated"}</strong>
                </div>
                <div className="admin-detail-item">
                  <span>Registration Date</span>
                  <strong>{formatDate(selectedUser.createdAt)}</strong>
                </div>
                <div className="admin-detail-item">
                  <span>College / Organisation</span>
                  <strong>{selectedUser.college || "—"}</strong>
                </div>
                <div className="admin-detail-item">
                  <span>Phone</span>
                  <strong>{selectedUser.phone || "Not provided"}</strong>
                </div>
                {selectedUser.role === "recruiter" && (
                  <div className="admin-detail-item">
                    <span>Recruiter Verification</span>
                    <strong style={{ textTransform: "capitalize" }}>
                      {selectedUser.recruiterVerificationStatus || "approved"}
                    </strong>
                  </div>
                )}
                {selectedUser.location && (
                  <div className="admin-detail-item">
                    <span>Location</span>
                    <strong>{selectedUser.location}</strong>
                  </div>
                )}
                {selectedUser.headline && (
                  <div className="admin-detail-item full">
                    <span>Headline</span>
                    <p>{selectedUser.headline}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="admin-modal-foot">
              <button type="button" className="admin-btn admin-btn-primary" onClick={() => setSelectedUser(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirmTarget)}
        title="Deactivate User Account"
        message={`Are you sure you want to deactivate ${confirmTarget?.name} (${confirmTarget?.email})? They will be blocked from accessing protected CareerHub features until reactivated.`}
        confirmLabel="Deactivate Account"
        variant="danger"
        loading={Boolean(updatingId)}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={() => handleStatusChange(confirmTarget, false)}
      />
    </>
  );
}
