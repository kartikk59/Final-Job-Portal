import { useCallback, useEffect, useState } from "react";
import { Search, Eye, Trash2, ExternalLink, Heart, X, RefreshCw } from "lucide-react";
import { adminService } from "../services/adminService";
import { useToast } from "../../integrated/components/common/Toast";
import ConfirmModal from "../components/ConfirmModal";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const RESOURCE_TYPE_LABELS = {
  external_link: "External Link",
  pdf: "PDF",
  document: "Document",
  youtube_playlist: "YouTube Playlist",
};

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function resolveResourceHref(res) {
  if (res?.fileUrl) {
    return res.fileUrl.startsWith("http") ? res.fileUrl : `${API_URL}${res.fileUrl}`;
  }
  if (res?.externalUrl) {
    return res.externalUrl;
  }
  return "";
}

export default function AdminResources() {
  const { showToast } = useToast();

  const [resources, setResources] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const [viewResource, setViewResource] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchResources = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await adminService.getResources({
        search: search.trim(),
        category: categoryFilter,
        resourceType: typeFilter,
      });
      setResources(response.resources || []);
      if (Array.isArray(response.categories) && response.categories.length > 0) {
        setCategories(response.categories);
      }
    } catch (err) {
      setError(err.message || "Could not load resources.");
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, typeFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchResources();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchResources]);

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const response = await adminService.deleteResource(deleteTarget._id);
      setResources((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      if (viewResource?._id === deleteTarget._id) setViewResource(null);
      showToast(response.message || "Resource removed successfully.", "success");
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || "Could not delete resource.", "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <section className="admin-glass-card">
        <div className="admin-page-head">
          <div>
            <span className="admin-eyebrow">PrepZone Moderation</span>
            <h1>Resource Management</h1>
            <p>Inspect uploaded study materials, links, and PDFs, and remove outdated or inappropriate items.</p>
          </div>
          <button type="button" className="admin-btn" onClick={fetchResources} disabled={loading}>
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
              placeholder="Search title, description, tags, or contributor..."
              aria-label="Search resources"
            />
          </div>

          <div className="admin-filters">
            <select
              className="admin-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              className="admin-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by resource type"
            >
              <option value="all">All Types</option>
              <option value="pdf">PDF</option>
              <option value="external_link">External Link</option>
              <option value="document">Document</option>
              <option value="youtube_playlist">YouTube Playlist</option>
            </select>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="admin-state-box">
          <h3>Loading resources...</h3>
          <p>Retrieving PrepZone resources from CareerHub.</p>
        </div>
      ) : error ? (
        <div className="admin-state-box admin-state-error">
          <h3>Could not load resources</h3>
          <p>{error}</p>
          <button type="button" className="admin-btn admin-btn-primary" onClick={fetchResources}>
            Retry
          </button>
        </div>
      ) : resources.length === 0 ? (
        <div className="admin-state-box">
          <h3>No resources found.</h3>
          <p>Try clearing your search or selecting a different category/type filter.</p>
        </div>
      ) : (
        <section className="admin-glass-card" style={{ padding: 16 }}>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Resource</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th>Uploaded By</th>
                  <th>Uploaded</th>
                  <th>Likes</th>
                  <th>File / Link</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {resources.map((item) => {
                  const href = resolveResourceHref(item);
                  return (
                    <tr key={item._id}>
                      <td>
                        <div className="admin-cell-main">{item.title}</div>
                        <div className="admin-cell-sub">
                          {item.description?.length > 72
                            ? `${item.description.slice(0, 72)}...`
                            : item.description}
                        </div>
                      </td>
                      <td>
                        <span className="admin-badge admin-badge-orange">{item.category}</span>
                      </td>
                      <td>
                        <span className="admin-badge admin-badge-slate">
                          {RESOURCE_TYPE_LABELS[item.resourceType] || item.resourceType || "Link"}
                        </span>
                      </td>
                      <td>{item.contributorName || "Community"}</td>
                      <td>{formatDate(item.createdAt)}</td>
                      <td>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontWeight: 600 }}>
                          <Heart size={13} color="#ed6f0b" />
                          {item.likesCount ?? 0}
                        </span>
                      </td>
                      <td>
                        {item.fileName ? (
                          <span className="admin-cell-sub" style={{ color: "#202633", fontWeight: 600 }}>
                            {item.fileName} {item.fileSize ? `(${item.fileSize})` : ""}
                          </span>
                        ) : href ? (
                          <a
                            href={href}
                            target="_blank"
                            rel="noreferrer"
                            className="admin-link-btn"
                            style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
                          >
                            <span>Open</span>
                            <ExternalLink size={12} />
                          </a>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td>
                        <div className="admin-actions">
                          <button type="button" className="admin-btn" onClick={() => setViewResource(item)}>
                            <Eye size={14} />
                            <span>View</span>
                          </button>
                          <button
                            type="button"
                            className="admin-btn admin-btn-danger"
                            onClick={() => setDeleteTarget(item)}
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

      {viewResource && (
        <div
          className="admin-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setViewResource(null);
          }}
        >
          <div className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="resource-view-title">
            <div className="admin-modal-head">
              <div>
                <span className="admin-eyebrow">Resource Details</span>
                <h2 id="resource-view-title">{viewResource.title}</h2>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setViewResource(null)}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <div className="admin-modal-body">
              <div className="admin-detail-grid">
                <div className="admin-detail-item">
                  <span>Category</span>
                  <strong>{viewResource.category}</strong>
                </div>
                <div className="admin-detail-item">
                  <span>Resource Type</span>
                  <strong>
                    {RESOURCE_TYPE_LABELS[viewResource.resourceType] || viewResource.resourceType || "Link"}
                  </strong>
                </div>
                <div className="admin-detail-item">
                  <span>Uploaded By</span>
                  <strong>{viewResource.contributorName || "Community Contributor"}</strong>
                </div>
                <div className="admin-detail-item">
                  <span>Upload Date</span>
                  <strong>{formatDate(viewResource.createdAt)}</strong>
                </div>
                <div className="admin-detail-item">
                  <span>Likes</span>
                  <strong>{viewResource.likesCount ?? 0}</strong>
                </div>
                <div className="admin-detail-item">
                  <span>File / Link Info</span>
                  <strong>
                    {viewResource.fileName
                      ? `${viewResource.fileName}${viewResource.fileSize ? ` (${viewResource.fileSize})` : ""}`
                      : viewResource.externalUrl || "No link attached"}
                  </strong>
                </div>
                {Array.isArray(viewResource.tags) && viewResource.tags.length > 0 && (
                  <div className="admin-detail-item full">
                    <span>Tags</span>
                    <p>{viewResource.tags.join(", ")}</p>
                  </div>
                )}
                <div className="admin-detail-item full">
                  <span>Description</span>
                  <p style={{ whiteSpace: "pre-line" }}>{viewResource.description}</p>
                </div>
              </div>
            </div>

            <div className="admin-modal-foot">
              {resolveResourceHref(viewResource) && (
                <a
                  href={resolveResourceHref(viewResource)}
                  target="_blank"
                  rel="noreferrer"
                  className="admin-btn"
                  style={{ textDecoration: "none" }}
                >
                  <ExternalLink size={14} />
                  <span>Open Resource</span>
                </a>
              )}
              <button
                type="button"
                className="admin-btn admin-btn-primary"
                onClick={() => setViewResource(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Resource"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? It will be permanently removed from PrepZone Resources.`}
        confirmLabel="Delete Resource"
        variant="danger"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
