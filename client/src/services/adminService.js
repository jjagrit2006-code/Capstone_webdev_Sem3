import api from './api';

export const adminService = {
  async getStats() {
    const { data } = await api.get('/admin/stats');
    return data;
  },
  async getUsers(params = {}) {
    const { data } = await api.get('/admin/users', { params });
    return data;
  },
  async toggleUserStatus(userId, isActive) {
    const { data } = await api.patch(`/admin/users/${userId}/status`, { isActive });
    return data;
  },
  async getCompanies(params = {}) {
    const { data } = await api.get('/admin/companies', { params });
    return data;
  },
  async verifyCompany(companyId, verificationStatus) {
    const { data } = await api.patch(`/admin/companies/${companyId}/verify`, {
      verificationStatus,
    });
    return data;
  },
  async getJobs(params = {}) {
    const { data } = await api.get('/admin/jobs', { params });
    return data;
  },
  async deleteJob(jobId) {
    const { data } = await api.delete(`/admin/jobs/${jobId}`);
    return data;
  },
};
