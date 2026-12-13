import { api } from "../../api";
import { resourceService } from "../../integrated/services/resourceService";

function toQueryString(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "" && value !== "all") {
      searchParams.set(key, String(value));
    }
  });
  const qs = searchParams.toString();
  return qs ? `?${qs}` : "";
}

export const adminService = {
  getDashboard() {
    return api("/api/admin/dashboard");
  },

  getUsers(params = {}) {
    return api(`/api/admin/users${toQueryString(params)}`);
  },

  updateUserStatus(id, isActive) {
    return api(`/api/admin/users/${id}/status`, {
      method: "PATCH",
      body: { isActive },
    });
  },

  getJobs(params = {}) {
    return api(`/api/admin/jobs${toQueryString(params)}`);
  },

  updateJob(id, payload) {
    return api(`/api/admin/jobs/${id}`, {
      method: "PUT",
      body: payload,
    });
  },

  deleteJob(id) {
    return api(`/api/admin/jobs/${id}`, {
      method: "DELETE",
    });
  },

  getResources(params = {}) {
    return api(`/api/admin/resources${toQueryString(params)}`);
  },

  deleteResource(id) {
    return resourceService.deleteResource(id);
  },

  getRecruiters(params = {}) {
    return api(`/api/admin/recruiters${toQueryString(params)}`);
  },

  updateRecruiterVerification(id, status) {
    return api(`/api/admin/recruiters/${id}/verification`, {
      method: "PATCH",
      body: { status },
    });
  },
};
