import api from './api';

export const jobService = {
  async getOverview() {
    const { data } = await api.get('/jobs/overview');
    return data;
  },
  async getJobs(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
    );
    const { data } = await api.get('/jobs', { params: cleanParams });
    return data;
  },
  async getMyJobs() {
    const { data } = await api.get('/jobs/mine');
    return data;
  },
  async getJobById(id) {
    const { data } = await api.get(`/jobs/${id}`);
    return data;
  },
  async createJob(payload) {
    const { data } = await api.post('/jobs', payload);
    return data;
  },
  async updateJob(id, payload) {
    const { data } = await api.put(`/jobs/${id}`, payload);
    return data;
  },
  async deleteJob(id) {
    const { data } = await api.delete(`/jobs/${id}`);
    return data;
  },
};
