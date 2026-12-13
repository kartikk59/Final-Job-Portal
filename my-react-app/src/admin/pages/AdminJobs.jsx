import { useCallback, useEffect, useState } from "react";
import { Search, Eye, Pencil, Trash2, X, RefreshCw } from "lucide-react";
import { adminService } from "../services/adminService";
import { useToast } from "../../integrated/components/common/Toast";
import ConfirmModal from "../components/ConfirmModal";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function AdminJobs() {
  const { showToast } = useToast();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [viewJob, setViewJob] = useState(null);
  const [editJob, setEditJob] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await adminService.getJobs({
        search: search.trim(),
        type: typeFilter,
        status: statusFilter,
      });
      setJobs(response.jobs || []);
    } catch (err) {
      setError(err.message || "Could not load jobs and internships.");
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchJobs();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchJobs]);

  function openEditModal(job) {
    setEditJob(job);
    setEditForm({
      title: job.title || "",
      companyName: job.companyName || "",
      category: job.category || "",
      role: job.role || "",
      location: job.location || "",
      workMode: job.workMode || "Remote",
      employmentType: job.employmentType || "Internship",
      experienceLevel: job.experienceLevel || "",
      status: job.status || "Active",
      stipendDisplay: job.stipendOrSalary?.display || "",
      description: job.description || "",
      skills: Array.isArray(job.skills) ? job.skills.join(", ") : "",
    });
  }

  async function handleSaveEdit(event) {
    event.preventDefault();
    if (!editJob) return;

    if (!editForm.title.trim() || !editForm.companyName.trim() || !editForm.location.trim() || !editForm.description.trim()) {
      showToast("Title, company name, location, and description are required.", "error");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: editForm.title.trim(),
        companyName: editForm.companyName.trim(),
        category: editForm.category.trim(),
        role: editForm.role.trim(),
        location: editForm.location.trim(),
        workMode: editForm.workMode,
        employmentType: editForm.employmentType,
        experienceLevel: editForm.experienceLevel.trim(),
        status: editForm.status,
        description: editForm.description.trim(),
        skills: editForm.skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        stipendOrSalary: {
          ...(editJob.stipendOrSalary || {}),
          display: editForm.stipendDisplay.trim(),
        },
      };

      const response = await adminService.updateJob(editJob._id, payload);
      const updated = response.job;
      setJobs((prev) => prev.map((item) => (item._id === editJob._id ? updated : item)));
      showToast(response.message || "Listing updated successfully.", "success");
      setEditJob(null);
    } catch (err) {
      showToast(err.message || "Could not update job listing.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const response = await adminService.deleteJob(deleteTarget._id);
      setJobs((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      if (viewJob?._id === deleteTarget._id) setViewJob(null);
      showToast(response.message || "Listing deleted successfully.", "success");
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || "Could not delete listing.", "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <section className="admin-glass-card">
        <div className="admin-page-head">
          <div>
            <span className="admin-eyebrow">Content Moderation</span>
            <h1>Job &amp; Internship Management</h1>
            <p>Review, edit, or remove job and internship listings posted across all recruiters.</p>
          </div>
          <button type="button" className="admin-btn" onClick={fetchJobs} disabled={loading}>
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
              placeholder="Search title, company, location, or recruiter..."
              aria-label="Search jobs and internships"
            />
          </div>

          <div className="admin-filters">
            <select
              className="admin-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by classification"
            >
              <option value="all">All Listings</option>
              <option value="job">Jobs Only</option>
              <option value="internship">Internships Only</option>
            </select>

            <select
              className="admin-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by listing status"
            >
              <option value="all">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="admin-state-box">
          <h3>Loading jobs and internships...</h3>
          <p>Fetching listings across all recruiters.</p>
        </div>
      ) : error ? (
        <div className="admin-state-box admin-state-error">
          <h3>Could not load listings</h3>
          <p>{error}</p>
          <button type="button" className="admin-btn admin-btn-primary" onClick={fetchJobs}>
            Retry
          </button>
        </div>
      ) : jobs.length === 0 ? (
        <div className="admin-state-box">
          <h3>No jobs found.</h3>
          <p>Try clearing your search or changing the job/internship filters.</p>
        </div>
      ) : (
        <section className="admin-glass-card" style={{ padding: 16 }}>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Title &amp; Company</th>
                  <th>Classification</th>
                  <th>Job Type</th>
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
                        <div className="admin-cell-main">{job.title}</div>
                        <div className="admin-cell-sub">{job.companyName}</div>
                      </td>
                      <td>
                        <span className={`admin-badge ${isInternship ? "admin-badge-orange" : "admin-badge-blue"}`}>
                          {isInternship ? "Internship" : "Job"}
                        </span>
                      </td>
                      <td>{job.employmentType || "—"}</td>
                      <td>
                        <div className="admin-cell-main" style={{ fontWeight: 600 }}>
                          {job.postedByRecruiter?.name || "Hiring Team"}
                        </div>
                        <div className="admin-cell-sub">{job.postedByRecruiter?.email || "—"}</div>
                      </td>
                      <td>{job.location || job.workMode || "—"}</td>
                      <td>{formatDate(job.createdAt)}</td>
                      <td>
                        <span
                          className={`admin-badge ${
                            job.status === "Active" ? "admin-badge-green" : "admin-badge-slate"
                          }`}
                        >
                          {job.status || "Active"}
                        </span>
                      </td>
                      <td>
                        <div className="admin-actions">
                          <button type="button" className="admin-btn" onClick={() => setViewJob(job)}>
                            <Eye size={14} />
                            <span>View</span>
                          </button>
                          <button type="button" className="admin-btn" onClick={() => openEditModal(job)}>
                            <Pencil size={14} />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            className="admin-btn admin-btn-danger"
                            onClick={() => setDeleteTarget(job)}
                          >
                            <Trash2 size={14} />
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
        </section>
      )}

      {viewJob && (
        <div
          className="admin-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setViewJob(null);
          }}
        >
          <div className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="job-view-title">
            <div className="admin-modal-head">
              <div>
                <span className="admin-eyebrow">Listing Details</span>
                <h2 id="job-view-title">{viewJob.title}</h2>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setViewJob(null)}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <div className="admin-modal-body">
              <div className="admin-detail-grid">
                <div className="admin-detail-item">
                  <span>Company</span>
                  <strong>{viewJob.companyName}</strong>
                </div>
                <div className="admin-detail-item">
                  <span>Classification / Type</span>
                  <strong>
                    {viewJob.employmentType === "Internship" ? "Internship" : "Job"} ({viewJob.employmentType})
                  </strong>
                </div>
                <div className="admin-detail-item">
                  <span>Category</span>
                  <strong>{viewJob.category || "—"}</strong>
                </div>
                <div className="admin-detail-item">
                  <span>Location &amp; Mode</span>
                  <strong>
                    {viewJob.location} • {viewJob.workMode}
                  </strong>
                </div>
                <div className="admin-detail-item">
                  <span>Recruiter</span>
                  <strong>
                    {viewJob.postedByRecruiter?.name || "Hiring Team"} ({viewJob.postedByRecruiter?.email || "—"})
                  </strong>
                </div>
                <div className="admin-detail-item">
                  <span>Compensation &amp; Status</span>
                  <strong>
                    {viewJob.stipendOrSalary?.display || "Not specified"} • {viewJob.status || "Active"}
                  </strong>
                </div>
                <div className="admin-detail-item">
                  <span>Date Posted</span>
                  <strong>{formatDate(viewJob.createdAt)}</strong>
                </div>
                <div className="admin-detail-item">
                  <span>Deadline</span>
                  <strong>{formatDate(viewJob.deadline)}</strong>
                </div>
                {Array.isArray(viewJob.skills) && viewJob.skills.length > 0 && (
                  <div className="admin-detail-item full">
                    <span>Required Skills</span>
                    <p>{viewJob.skills.join(", ")}</p>
                  </div>
                )}
                <div className="admin-detail-item full">
                  <span>Description</span>
                  <p style={{ whiteSpace: "pre-line" }}>{viewJob.description}</p>
                </div>
              </div>
            </div>

            <div className="admin-modal-foot">
              <button type="button" className="admin-btn" onClick={() => setViewJob(null)}>
                Close
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-primary"
                onClick={() => {
                  const target = viewJob;
                  setViewJob(null);
                  openEditModal(target);
                }}
              >
                Edit Listing
              </button>
            </div>
          </div>
        </div>
      )}

      {editJob && (
        <div
          className="admin-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) setEditJob(null);
          }}
        >
          <form className="admin-modal" onSubmit={handleSaveEdit}>
            <div className="admin-modal-head">
              <div>
                <span className="admin-eyebrow">Moderate Listing</span>
                <h2>Edit Job / Internship</h2>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setEditJob(null)}
                disabled={saving}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <div className="admin-modal-body">
              <div className="admin-form-grid">
                <label className="admin-form-field">
                  Job Title
                  <input
                    className="admin-input"
                    required
                    value={editForm.title}
                    onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
                  />
                </label>

                <label className="admin-form-field">
                  Company Name
                  <input
                    className="admin-input"
                    required
                    value={editForm.companyName}
                    onChange={(e) => setEditForm((f) => ({ ...f, companyName: e.target.value }))}
                  />
                </label>

                <label className="admin-form-field">
                  Employment Type
                  <select
                    className="admin-select"
                    value={editForm.employmentType}
                    onChange={(e) => setEditForm((f) => ({ ...f, employmentType: e.target.value }))}
                  >
                    <option value="Internship">Internship</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                  </select>
                </label>

                <label className="admin-form-field">
                  Status
                  <select
                    className="admin-select"
                    value={editForm.status}
                    onChange={(e) => setEditForm((f) => ({ ...f, status: e.target.value }))}
                  >
                    <option value="Active">Active</option>
                    <option value="Closed">Closed</option>
                  </select>
                </label>

                <label className="admin-form-field">
                  Work Mode
                  <select
                    className="admin-select"
                    value={editForm.workMode}
                    onChange={(e) => setEditForm((f) => ({ ...f, workMode: e.target.value }))}
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                    <option value="Work from Home">Work from Home</option>
                  </select>
                </label>

                <label className="admin-form-field">
                  Location
                  <input
                    className="admin-input"
                    required
                    value={editForm.location}
                    onChange={(e) => setEditForm((f) => ({ ...f, location: e.target.value }))}
                  />
                </label>

                <label className="admin-form-field">
                  Category
                  <input
                    className="admin-input"
                    value={editForm.category}
                    onChange={(e) => setEditForm((f) => ({ ...f, category: e.target.value }))}
                  />
                </label>

                <label className="admin-form-field">
                  Compensation Display
                  <input
                    className="admin-input"
                    value={editForm.stipendDisplay}
                    onChange={(e) => setEditForm((f) => ({ ...f, stipendDisplay: e.target.value }))}
                    placeholder="e.g. ₹ 15,000 / Month"
                  />
                </label>

                <label className="admin-form-field full">
                  Skills (comma-separated)
                  <input
                    className="admin-input"
                    value={editForm.skills}
                    onChange={(e) => setEditForm((f) => ({ ...f, skills: e.target.value }))}
                  />
                </label>

                <label className="admin-form-field full">
                  Description
                  <textarea
                    rows={4}
                    className="admin-textarea"
                    required
                    value={editForm.description}
                    onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))}
                  />
                </label>
              </div>
            </div>

            <div className="admin-modal-foot">
              <button type="button" className="admin-btn" onClick={() => setEditJob(null)} disabled={saving}>
                Cancel
              </button>
              <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Job / Internship"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title}" at ${deleteTarget?.companyName}? This action cannot be undone.`}
        confirmLabel="Delete Listing"
        variant="danger"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
