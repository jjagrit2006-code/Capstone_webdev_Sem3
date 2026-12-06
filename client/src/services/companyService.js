import api from './api';

export const companyService = {
  async getMyCompany() {
    const { data } = await api.get('/companies/my-company');
    return data;
  },
  async createCompany(payload) {
    const { data } = await api.post('/companies', payload);
    return data;
  },
  async updateCompany(id, payload) {
    const { data } = await api.put(`/companies/${id}`, payload);
    return data;
  },
  async getCompanyById(id) {
    const { data } = await api.get(`/companies/${id}`);
    return data;
  },
};
