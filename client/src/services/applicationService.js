import api from './api';

export const applicationService = {
  async applyToJob(jobId, payload) {
    const { data } = await api.post(`/jobs/${jobId}/apply`, payload);
    return data;
  },
  async getMyApplications() {
    const { data } = await api.get('/applications/my-applications');
    return data;
  },
  async getJobApplicants(jobId) {
    const { data } = await api.get(`/jobs/${jobId}/applicants`);
    return data;
  },
  async updateApplicationStatus(applicationId, payload) {
    const { data } = await api.patch(`/applications/${applicationId}/status`, payload);
    return data;
  },
};
