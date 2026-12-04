import { describe, it, expect, vi, beforeEach } from 'vitest';
import siteService from '../services/sites/siteService';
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

describe('SiteService', () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    describe('getAllSites', () => {
        it('should call api.get with correct URL and default params', async () => {
            const mockContent = [{ id: 'site-1' }];
            api.get.mockResolvedValueOnce({ data: { data: { content: mockContent } } });

            const result = await siteService.getAllSites();

            expect(api.get).toHaveBeenCalledWith('/api/v1/sites', {
                params: { page: 0, size: 10, sortBy: 'createdAt', sortDirection: 'DESC' }
            });
            expect(result).toEqual(mockContent);
        });

        it('should return raw array if response.data is an array', async () => {
            const mockArray = [{ id: 'site-1' }, { id: 'site-2' }];
            api.get.mockResolvedValueOnce({ data: mockArray });

            const result = await siteService.getAllSites({ page: 1 });

            expect(api.get).toHaveBeenCalledWith('/api/v1/sites', { params: { page: 1 } });
            expect(result).toEqual(mockArray);
        });
    });

    describe('getSiteById', () => {
        it('should call api.get with siteId in URL', async () => {
            const mockSite = { id: 'site-123', name: 'Test Site' };
            api.get.mockResolvedValueOnce({ data: { data: mockSite } });

            const result = await siteService.getSiteById('company-1', 'site-123');

            expect(api.get).toHaveBeenCalledWith('/api/v1/sites/site-123');
            expect(result).toEqual(mockSite);
        });

        it('should fallback to response.data directly', async () => {
            const mockSite = { id: 'site-123', name: 'Test Site' };
            api.get.mockResolvedValueOnce({ data: mockSite });

            const result = await siteService.getSiteById('company-1', 'site-123');

            expect(result).toEqual(mockSite);
        });
    });

    describe('createSite', () => {
        it('should POST correct data to /api/v1/sites', async () => {
            const payload = { name: 'New Site' };
            const mockResponse = { id: 'site-new', ...payload };
            api.post.mockResolvedValueOnce({ data: mockResponse });

            const result = await siteService.createSite('company-1', payload);

            expect(api.post).toHaveBeenCalledWith('/api/v1/sites', payload);
            expect(result).toEqual(mockResponse);
        });
    });

    describe('updateSite', () => {
        it('should PUT correct data to site URL', async () => {
            const payload = { name: 'Updated Site' };
            const mockResponse = { success: true };
            api.put.mockResolvedValueOnce({ data: mockResponse });

            const result = await siteService.updateSite('site-123', payload);

            expect(api.put).toHaveBeenCalledWith('/api/v1/sites/site-123', payload);
            expect(result).toEqual(mockResponse);
        });
    });

    describe('deleteSite', () => {
        it('should send DELETE to site URL', async () => {
            const mockResponse = { success: true };
            api.delete.mockResolvedValueOnce({ data: mockResponse });

            const result = await siteService.deleteSite('company-1', 'site-123');

            expect(api.delete).toHaveBeenCalledWith('/api/v1/sites/site-123');
            expect(result).toEqual(mockResponse);
        });
    });

    describe('getSiteInfrastructure', () => {
        it('should call grid infrastructure endpoint and return array', async () => {
            const mockInfra = [{ siteId: 'site-1', load: 100 }];
            api.post.mockResolvedValueOnce({ data: mockInfra });

            const result = await siteService.getSiteInfrastructure();

            expect(api.post).toHaveBeenCalledWith('/api/v1/sites/telemetry/infrastructure', { days: 0 });
            expect(result).toEqual(mockInfra);
        });

        it('should fallback to data.data or empty array', async () => {
            api.post.mockResolvedValueOnce({ data: { data: [{ id: 4 }] } });
            let result = await siteService.getSiteInfrastructure();
            expect(result).toEqual([{ id: 4 }]);

            api.post.mockResolvedValueOnce({ data: null });
            result = await siteService.getSiteInfrastructure();
            expect(result).toEqual([]);
        });
    });
});
