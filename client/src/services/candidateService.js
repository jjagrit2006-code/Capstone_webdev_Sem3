import api from './api';

export const candidateService = {
  async getProfile() {
    const { data } = await api.get('/candidates/profile');
    return data;
  },
  async updateProfile(payload) {
    const { data } = await api.put('/candidates/profile', payload);
    return data;
  },
  async uploadResumeFile(file) {
    const formData = new FormData();
    formData.append('resume', file);
    const { data } = await api.post('/candidates/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async saveResumeUrl(resumeUrl) {
    const { data } = await api.post('/candidates/resume', { resumeUrl });
    return data;
  },
};
