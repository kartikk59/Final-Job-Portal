import { useCallback, useEffect, useState } from "react";
import { Edit3, Eye, Search, Trash2, X } from "lucide-react";
import { adminService } from "../services/adminService";
import ConfirmModal from "../components/ConfirmModal";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

export default function AdminJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [viewJob, setViewJob] = useState(null);
  const [editJob, setEditJob] = useState(null);
  const [editDraft, setEditDraft] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await adminService.getJobs({
        search,
        type: typeFilter,
        status: statusFilter,
      });
      setJobs(res.jobs || []);
    } catch (err) {
      setError(err.message || "Could not load jobs and internships.");
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadJobs();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadJobs]);

  const openEdit = (job) => {
    setEditJob(job);
    setEditDraft({
      title: job.title || "",
      companyName: job.companyName || "",
      category: job.category || "Software Development",
      employmentType: job.employmentType || "Full-time",
      workMode: job.workMode || "Remote",
      location: job.location || "",
      status: job.status || "Active",
      description: job.description || "",
    });
    setError("");
    setNotice("");
  };

  const handleSaveEdit = async (event) => {
    event.preventDefault();
    if (!editJob || !editDraft || busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await adminService.updateJob(editJob._id, editDraft);
      setJobs((prev) =>
        prev.map((j) => (j._id === editJob._id ? res.job : j))
      );
      setNotice(res.message || "Listing updated successfully.");
      setEditJob(null);
      setEditDraft(null);
    } catch (err) {
      setError(err.message || "Could not update listing.");
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await adminService.deleteJob(deleteTarget._id);
      setJobs((prev) => prev.filter((j) => j._id !== deleteTarget._id));
      if (viewJob?._id === deleteTarget._id) setViewJob(null);
      setNotice(res.message || "Listing deleted successfully.");
      setDeleteTarget(null);
    } catch (err) {
      setError(err.message || "Could not delete listing.");
      setDeleteTarget(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <section className="adm-card">
        <div className="adm-page-head">
          <div>
            <span className="adm-eyebrow">Content Moderation</span>
            <h1 className="adm-title">Jobs &amp; Internships Management</h1>
            <p className="adm-subtitle">
              Inspect, edit, close, or remove job and internship listings across
              all recruiters.
            </p>
          </div>
          <span className="adm-badge adm-badge-orange">
            {jobs.length} {jobs.length === 1 ? "listing" : "listings"}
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
              placeholder="Search by job title, company, location, or recruiter..."
            />
          </div>

          <select
            className="adm-select"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter by classification"
          >
            <option value="all">All (Jobs &amp; Internships)</option>
            <option value="job">Jobs Only</option>
            <option value="internship">Internships Only</option>
          </select>

          <select
            className="adm-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by listing status"
          >
            <option value="all">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Closed">Closed</option>
          </select>
        </div>
      </section>

      {notice && <div className="adm-success-banner">{notice}</div>}
      {error && <div className="adm-error-banner">{error}</div>}

      <section className="adm-card">
        {loading ? (
          <div className="adm-state-box">Loading jobs and internships...</div>
        ) : jobs.length === 0 ? (
          <div className="adm-state-box">No jobs found.</div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Role &amp; Company</th>
                  <th>Classification</th>
                  <th>Type</th>
                  <th>Recruiter</th>
                  <th>Location</th>
                  <th>Posted</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => {
                  const isInternship = job.employmentType === "Internship";
                  return (
                    <tr key={job._id}>
                      <td>
                        <div className="adm-cell-primary">{job.title}</div>
                        <div className="adm-cell-sub">{job.companyName}</div>
                      </td>
                      <td>
                        <span
                          className={`adm-badge ${
                            isInternship
                              ? "adm-badge-amber"
                              : "adm-badge-orange"
                          }`}
                        >
                          {isInternship ? "Internship" : "Job"}
                        </span>
                      </td>
                      <td>
                        <div>{job.employmentType}</div>
                        <div className="adm-cell-sub">{job.workMode}</div>
                      </td>
                      <td>
                        <div>{job.postedByRecruiter?.name || "Hiring Team"}</div>
                        <div className="adm-cell-sub">
                          {job.postedByRecruiter?.email || "—"}
                        </div>
                      </td>
                      <td>{job.location || "—"}</td>
                      <td>{formatDate(job.createdAt)}</td>
                      <td>
                        <span
                          className={`adm-badge ${
                            job.status === "Active"
                              ? "adm-badge-green"
                              : "adm-badge-slate"
                          }`}
                        >
                          {job.status || "Active"}
                        </span>
                      </td>
                      <td>
                        <div className="adm-actions">
                          <button
                            type="button"
                            className="adm-btn adm-btn-neutral"
                            onClick={() => setViewJob(job)}
                          >
                            <Eye size={13} />
                            <span>View</span>
                          </button>
                          <button
                            type="button"
                            className="adm-btn adm-btn-soft"
                            onClick={() => openEdit(job)}
                          >
                            <Edit3 size={13} />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            className="adm-btn adm-btn-danger"
                            onClick={() => setDeleteTarget(job)}
                          >
                            <Trash2 size={13} />
                            <span>Delete</span>
                          </button>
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

      {viewJob && (
        <div
          className="adm-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setViewJob(null);
          }}
        >
          <div className="adm-modal" role="dialog" aria-modal="true">
            <div className="adm-modal-head">
              <h3>{viewJob.title}</h3>
              <button
                type="button"
                className="adm-modal-close"
                onClick={() => setViewJob(null)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <div className="adm-modal-body">
              <div className="adm-detail-grid">
                <div className="adm-detail-item">
                  <span>Company</span>
                  <p>{viewJob.companyName}</p>
                </div>
                <div className="adm-detail-item">
                  <span>Classification / Type</span>
                  <p>
                    {viewJob.employmentType === "Internship"
                      ? "Internship"
                      : "Job"}{" "}
                    ({viewJob.employmentType} · {viewJob.workMode})
                  </p>
                </div>
                <div className="adm-detail-item">
                  <span>Category</span>
                  <p>{viewJob.category}</p>
                </div>
                <div className="adm-detail-item">
                  <span>Location</span>
                  <p>{viewJob.location}</p>
                </div>
                <div className="adm-detail-item">
                  <span>Recruiter</span>
                  <p>
                    {viewJob.postedByRecruiter?.name || "Hiring Team"} (
                    {viewJob.postedByRecruiter?.email || "—"})
                  </p>
                </div>
                <div className="adm-detail-item">
                  <span>Status / Posted</span>
                  <p>
                    {viewJob.status || "Active"} ·{" "}
                    {formatDate(viewJob.createdAt)}
                  </p>
                </div>
                {viewJob.skills?.length > 0 && (
                  <div className="adm-detail-item full">
                    <span>Required Skills</span>
                    <p>{viewJob.skills.join(", ")}</p>
                  </div>
                )}
                <div className="adm-detail-item full">
                  <span>Description</span>
                  <p>{viewJob.description}</p>
                </div>
              </div>
            </div>
            <div className="adm-modal-actions">
              <button
                type="button"
                className="adm-btn adm-btn-neutral"
                onClick={() => setViewJob(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {editJob && editDraft && (
        <div
          className="adm-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !busy) {
              setEditJob(null);
              setEditDraft(null);
            }
          }}
        >
          <form
            className="adm-modal"
            onSubmit={handleSaveEdit}
            role="dialog"
            aria-modal="true"
          >
            <div className="adm-modal-head">
              <h3>Edit Listing</h3>
              <button
                type="button"
                className="adm-modal-close"
                onClick={() => {
                  setEditJob(null);
                  setEditDraft(null);
                }}
                disabled={busy}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <div className="adm-modal-body">
              <div className="adm-form-grid">
                <label className="adm-field">
                  <span>Title</span>
                  <input
                    type="text"
                    className="adm-input"
                    required
                    value={editDraft.title}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, title: e.target.value })
                    }
                  />
                </label>
                <label className="adm-field">
                  <span>Company Name</span>
                  <input
                    type="text"
                    className="adm-input"
                    required
                    value={editDraft.companyName}
                    onChange={(e) =>
                      setEditDraft({
                        ...editDraft,
                        companyName: e.target.value,
                      })
                    }
                  />
                </label>
                <label className="adm-field">
                  <span>Employment Type</span>
                  <select
                    className="adm-select"
                    value={editDraft.employmentType}
                    onChange={(e) =>
                      setEditDraft({
                        ...editDraft,
                        employmentType: e.target.value,
                      })
                    }
                  >
                    <option value="Internship">Internship</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                  </select>
                </label>
                <label className="adm-field">
                  <span>Work Mode</span>
                  <select
                    className="adm-select"
                    value={editDraft.workMode}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, workMode: e.target.value })
                    }
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                    <option value="Work from Home">Work from Home</option>
                  </select>
                </label>
                <label className="adm-field">
                  <span>Location</span>
                  <input
                    type="text"
                    className="adm-input"
                    required
                    value={editDraft.location}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, location: e.target.value })
                    }
                  />
                </label>
                <label className="adm-field">
                  <span>Status</span>
                  <select
                    className="adm-select"
                    value={editDraft.status}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, status: e.target.value })
                    }
                  >
                    <option value="Active">Active</option>
                    <option value="Closed">Closed</option>
                  </select>
                </label>
                <label className="adm-field full">
                  <span>Category</span>
                  <input
                    type="text"
                    className="adm-input"
                    required
                    value={editDraft.category}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, category: e.target.value })
                    }
                  />
                </label>
                <label className="adm-field full">
                  <span>Description</span>
                  <textarea
                    className="adm-textarea"
                    required
                    value={editDraft.description}
                    onChange={(e) =>
                      setEditDraft({
                        ...editDraft,
                        description: e.target.value,
                      })
                    }
                  />
                </label>
              </div>
            </div>
            <div className="adm-modal-actions">
              <button
                type="button"
                className="adm-btn adm-btn-neutral"
                onClick={() => {
                  setEditJob(null);
                  setEditDraft(null);
                }}
                disabled={busy}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="adm-btn adm-btn-primary"
                disabled={busy}
              >
                {busy ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Listing"
        message={`Permanently delete "${deleteTarget?.title}" at ${deleteTarget?.companyName}? This action cannot be undone.`}
        confirmLabel="Delete Listing"
        confirmVariant="danger"
        busy={busy}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
