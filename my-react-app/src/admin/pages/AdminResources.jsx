import { useCallback, useEffect, useState } from "react";
import { ExternalLink, Eye, Search, ThumbsUp, Trash2, X } from "lucide-react";
import { adminService } from "../services/adminService";
import ConfirmModal from "../components/ConfirmModal";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

export default function AdminResources() {
  const [resources, setResources] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [viewResource, setViewResource] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadResources = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await adminService.getResources({
        search,
        category: categoryFilter,
      });
      setResources(res.resources || []);
      if (Array.isArray(res.categories)) {
        setCategories(res.categories);
      }
    } catch (err) {
      setError(err.message || "Could not load resources.");
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadResources();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadResources]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget || busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await adminService.deleteResource(deleteTarget._id);
      setResources((prev) => prev.filter((r) => r._id !== deleteTarget._id));
      if (viewResource?._id === deleteTarget._id) setViewResource(null);
      setNotice(res.message || "Resource removed successfully.");
      setDeleteTarget(null);
    } catch (err) {
      setError(err.message || "Could not delete resource.");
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
            <span className="adm-eyebrow">Prep Zone Moderation</span>
            <h1 className="adm-title">Resource Management</h1>
            <p className="adm-subtitle">
              Review study notes, DSA sheets, links, and uploaded PDFs, and
              remove inappropriate or outdated items.
            </p>
          </div>
          <span className="adm-badge adm-badge-orange">
            {resources.length} {resources.length === 1 ? "resource" : "resources"}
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
              placeholder="Search by title, uploader, or tags..."
            />
          </div>

          <select
            className="adm-select"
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
        </div>
      </section>

      {notice && <div className="adm-success-banner">{notice}</div>}
      {error && <div className="adm-error-banner">{error}</div>}

      <section className="adm-card">
        {loading ? (
          <div className="adm-state-box">Loading resources...</div>
        ) : resources.length === 0 ? (
          <div className="adm-state-box">No resources found.</div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Title &amp; Link</th>
                  <th>Category</th>
                  <th>Uploaded By</th>
                  <th>Uploaded</th>
                  <th>Likes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {resources.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <div className="adm-cell-primary">{item.title}</div>
                      <div className="adm-cell-sub">
                        {item.fileName
                          ? `File: ${item.fileName}`
                          : item.externalUrl
                          ? item.externalUrl
                          : item.resourceType}
                      </div>
                    </td>
                    <td>
                      <span className="adm-badge adm-badge-orange">
                        {item.category}
                      </span>
                    </td>
                    <td>{item.contributorName || "Community Contributor"}</td>
                    <td>{formatDate(item.createdAt)}</td>
                    <td>
                      <span className="adm-badge adm-badge-slate">
                        <ThumbsUp size={11} />
                        <span>{item.likesCount ?? 0}</span>
                      </span>
                    </td>
                    <td>
                      <div className="adm-actions">
                        <button
                          type="button"
                          className="adm-btn adm-btn-neutral"
                          onClick={() => setViewResource(item)}
                        >
                          <Eye size={13} />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          className="adm-btn adm-btn-danger"
                          onClick={() => setDeleteTarget(item)}
                        >
                          <Trash2 size={13} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {viewResource && (
        <div
          className="adm-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setViewResource(null);
          }}
        >
          <div className="adm-modal" role="dialog" aria-modal="true">
            <div className="adm-modal-head">
              <h3>{viewResource.title}</h3>
              <button
                type="button"
                className="adm-modal-close"
                onClick={() => setViewResource(null)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <div className="adm-modal-body">
              <div className="adm-detail-grid">
                <div className="adm-detail-item">
                  <span>Category</span>
                  <p>{viewResource.category}</p>
                </div>
                <div className="adm-detail-item">
                  <span>Type</span>
                  <p>{viewResource.resourceType}</p>
                </div>
                <div className="adm-detail-item">
                  <span>Uploaded By</span>
                  <p>{viewResource.contributorName || "Community Contributor"}</p>
                </div>
                <div className="adm-detail-item">
                  <span>Uploaded On</span>
                  <p>{formatDate(viewResource.createdAt)}</p>
                </div>
                {viewResource.tags?.length > 0 && (
                  <div className="adm-detail-item full">
                    <span>Tags</span>
                    <p>{viewResource.tags.join(", ")}</p>
                  </div>
                )}
                <div className="adm-detail-item full">
                  <span>Description</span>
                  <p>{viewResource.description}</p>
                </div>
                {(viewResource.externalUrl || viewResource.fileUrl) && (
                  <div className="adm-detail-item full">
                    <span>Resource Link / File</span>
                    <p>
                      <a
                        href={viewResource.externalUrl || viewResource.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="adm-link-btn"
                        style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
                      >
                        <ExternalLink size={13} />
                        <span>
                          {viewResource.fileName ||
                            viewResource.externalUrl ||
                            "Open Resource"}
                        </span>
                      </a>
                    </p>
                  </div>
                )}
              </div>
            </div>
            <div className="adm-modal-actions">
              <button
                type="button"
                className="adm-btn adm-btn-neutral"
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
        message={`Remove "${deleteTarget?.title}" from Prep Zone? This will permanently delete the resource.`}
        confirmLabel="Delete Resource"
        confirmVariant="danger"
        busy={busy}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
