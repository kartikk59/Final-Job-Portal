import { api } from "../../api";

function buildQuery(params = {}) {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      sp.set(key, String(value));
    }
  });
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

export const adminService = {
  getDashboard: () => api("/api/admin/dashboard"),

  getUsers: (params) => api(`/api/admin/users${buildQuery(params)}`),

  updateUserStatus: (id, isActive) =>
    api(`/api/admin/users/${id}/status`, {
      method: "PATCH",
      body: { isActive },
    }),

  getJobs: (params) => api(`/api/admin/jobs${buildQuery(params)}`),

  updateJob: (id, payload) =>
    api(`/api/admin/jobs/${id}`, {
      method: "PUT",
      body: payload,
    }),

  deleteJob: (id) =>
    api(`/api/admin/jobs/${id}`, {
      method: "DELETE",
    }),

  getResources: (params) => api(`/api/admin/resources${buildQuery(params)}`),

  deleteResource: (id) =>
    api(`/api/resources/${id}`, {
      method: "DELETE",
    }),

  getRecruiters: (params) => api(`/api/admin/recruiters${buildQuery(params)}`),

  updateRecruiterVerification: (id, status) =>
    api(`/api/admin/recruiters/${id}/verification`, {
      method: "PATCH",
      body: { status },
    }),
};
