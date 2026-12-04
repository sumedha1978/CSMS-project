import { describe, it, expect, vi, beforeEach } from 'vitest';
import companyService from '../services/companies/companyService';
import api from '../services/axiosConfig';

// Mock api
vi.mock('../services/axiosConfig', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
        put: vi.fn(),
        delete: vi.fn(),
    }
}));

describe('CompanyService', () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    describe('getAllCompanies', () => {
        it('should call api.get with correct URL and return response.data', async () => {
            const mockResponse = { data: [{ id: 1, name: 'Company A' }] };
            api.get.mockResolvedValueOnce({ data: mockResponse });

            const result = await companyService.getAllCompanies();

            expect(api.get).toHaveBeenCalledWith('/api/companies');
            expect(result).toEqual(mockResponse);
        });

        it('should propagate errors on failure', async () => {
            const mockError = new Error('Database Error');
            api.get.mockRejectedValueOnce(mockError);

            await expect(companyService.getAllCompanies()).rejects.toThrow('Database Error');
        });
    });

    describe('getCompanyById', () => {
        it('should call api.get with id in URL and return response.data', async () => {
            const mockResponse = { id: 42, name: 'Company B' };
            api.get.mockResolvedValueOnce({ data: mockResponse });

            const result = await companyService.getCompanyById(42);

            expect(api.get).toHaveBeenCalledWith('/api/companies/42');
            expect(result).toEqual(mockResponse);
        });

        it('should propagate errors on failure', async () => {
            const mockError = new Error('Not Found');
            api.get.mockRejectedValueOnce(mockError);

            await expect(companyService.getCompanyById(42)).rejects.toThrow('Not Found');
        });
    });

    describe('createCompany', () => {
        it('should call api.post with data and return response.data', async () => {
            const companyData = { name: 'New Company' };
            const mockResponse = { id: 100, name: 'New Company' };
            api.post.mockResolvedValueOnce({ data: mockResponse });

            const result = await companyService.createCompany(companyData);

            expect(api.post).toHaveBeenCalledWith('/api/companies', companyData);
            expect(result).toEqual(mockResponse);
        });

        it('should propagate errors on failure', async () => {
            const companyData = { name: 'New Company' };
            const mockError = new Error('Conflict');
            api.post.mockRejectedValueOnce(mockError);

            await expect(companyService.createCompany(companyData)).rejects.toThrow('Conflict');
        });
    });

    describe('updateCompany', () => {
        it('should call api.put with id and data and return response.data', async () => {
            const companyData = { name: 'Updated Company' };
            const mockResponse = { id: 42, name: 'Updated Company' };
            api.put.mockResolvedValueOnce({ data: mockResponse });

            const result = await companyService.updateCompany(42, companyData);

            expect(api.put).toHaveBeenCalledWith('/api/companies/42', companyData);
            expect(result).toEqual(mockResponse);
        });

        it('should propagate errors on failure', async () => {
            const companyData = { name: 'Updated Company' };
            const mockError = new Error('Forbidden');
            api.put.mockRejectedValueOnce(mockError);

            await expect(companyService.updateCompany(42, companyData)).rejects.toThrow('Forbidden');
        });
    });

    describe('deleteCompany', () => {
        it('should call api.delete with id and return response.data', async () => {
            const mockResponse = { success: true };
            api.delete.mockResolvedValueOnce({ data: mockResponse });

            const result = await companyService.deleteCompany(42);

            expect(api.delete).toHaveBeenCalledWith('/api/companies/42');
            expect(result).toEqual(mockResponse);
        });

        it('should propagate errors on failure', async () => {
            const mockError = new Error('Bad Request');
            api.delete.mockRejectedValueOnce(mockError);

            await expect(companyService.deleteCompany(42)).rejects.toThrow('Bad Request');
        });
    });
});
