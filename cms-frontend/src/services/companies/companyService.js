import api from '../axiosConfig';

const companyService = {
    async getAllCompanies() {
        const response = await api.get('/api/companies');
        return response.data;
    },

    async getCompanyById(id) {
        const response = await api.get(`/api/companies/${id}`);
        return response.data;
    },

    async createCompany(data) {
        const response = await api.post('/api/companies', data);
        return response.data;
    },

    async updateCompany(id, data) {
        const response = await api.put(`/api/companies/${id}`, data);
        return response.data;
    },

    async deleteCompany(id) {
        const response = await api.delete(`/api/companies/${id}`);
        return response.data;
    }
};

export default companyService;
