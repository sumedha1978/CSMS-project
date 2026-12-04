import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import alertService from '../services/alerts/alertService';
import api from '../services/axiosConfig';

// Mock api
vi.mock('../services/axiosConfig', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
        put: vi.fn(),
        delete: vi.fn(),
        patch: vi.fn(),
    }
}));

describe('AlertService', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        localStorage.clear();
    });

    afterEach(() => {
        localStorage.clear();
    });

    describe('getAlertSummaryBySite', () => {
        it('should call api.get with correct URL and return data', async () => {
            const mockData = { data: { summary: 'test' } };
            api.get.mockResolvedValueOnce({ data: mockData });

            const result = await alertService.getAlertSummaryBySite('site-123');

            expect(api.get).toHaveBeenCalledWith('api/alerts/summary/site/site-123');
            expect(result).toEqual(mockData.data);
        });

        it('should fallback to response.data if data.data is not present', async () => {
            const mockData = { summary: 'test' };
            api.get.mockResolvedValueOnce({ data: mockData });

            const result = await alertService.getAlertSummaryBySite('site-123');

            expect(result).toEqual(mockData);
        });

        it('should log error and throw on failure', async () => {
            const error = new Error('Fetch failed');
            api.get.mockRejectedValueOnce(error);

            await expect(alertService.getAlertSummaryBySite('site-123')).rejects.toThrow('Fetch failed');
        });
    });

    describe('getAllAlertsBySite', () => {
        it('should return array response directly', async () => {
            const mockArray = [{ id: 1 }, { id: 2 }];
            api.get.mockResolvedValueOnce({ data: mockArray });

            const result = await alertService.getAllAlertsBySite('site-123');

            expect(api.get).toHaveBeenCalledWith('api/alerts/site/site-123/all');
            expect(result).toEqual(mockArray);
        });

        it('should fallback to data.data or empty array', async () => {
            api.get.mockResolvedValueOnce({ data: { data: [{ id: 3 }] } });
            let result = await alertService.getAllAlertsBySite('site-123');
            expect(result).toEqual([{ id: 3 }]);

            api.get.mockResolvedValueOnce({ data: null });
            result = await alertService.getAllAlertsBySite('site-123');
            expect(result).toEqual([]);
        });
    });

    describe('getActiveAlerts', () => {
        it('should use site-specific URL if selectedSiteId is present in localStorage', async () => {
            localStorage.setItem('selectedSiteId', 'site-789');
            api.get.mockResolvedValueOnce({ data: [] });

            await alertService.getActiveAlerts();

            expect(api.get).toHaveBeenCalledWith('api/alerts/site/site-789/active');
        });

        it('should use global URL if selectedSiteId is not in localStorage', async () => {
            api.get.mockResolvedValueOnce({ data: [] });

            await alertService.getActiveAlerts();

            expect(api.get).toHaveBeenCalledWith('api/alerts/active');
        });
    });

    describe('getCompanyAlertsStats', () => {
        it('should call correct endpoint', async () => {
            const mockStats = { critical: 2 };
            api.get.mockResolvedValueOnce({ data: mockStats });

            const result = await alertService.getCompanyAlertsStats();

            expect(api.get).toHaveBeenCalledWith('api/alerts/summary/company');
            expect(result).toEqual(mockStats);
        });
    });

    describe('getResolvedAlerts', () => {
        it('should return length of resolved alerts array (with site)', async () => {
            localStorage.setItem('selectedSiteId', 'site-123');
            api.get.mockResolvedValueOnce({ data: [{}, {}] });

            const count = await alertService.getResolvedAlerts();

            expect(api.get).toHaveBeenCalledWith('api/alerts/site/site-123/resolved');
            expect(count).toBe(2);
        });

        it('should return length of resolved alerts array (global)', async () => {
            api.get.mockResolvedValueOnce({ data: [{}, {}, {}] });

            const count = await alertService.getResolvedAlerts();

            expect(api.get).toHaveBeenCalledWith('api/alerts/resolved');
            expect(count).toBe(3);
        });

        it('should return 0 if response data is not an array', async () => {
            api.get.mockResolvedValueOnce({ data: null });
            const count = await alertService.getResolvedAlerts();
            expect(count).toBe(0);
        });
    });

    describe('getResolvedAlertsByCharger', () => {
        it('should call correct POST endpoint', async () => {
            const mockContent = [{ id: 1 }];
            api.post.mockResolvedValueOnce({ data: { data: { content: mockContent } } });

            const result = await alertService.getResolvedAlertsByCharger('charger-1', { page: 1, size: 5 });

            expect(api.post).toHaveBeenCalledWith('api/alerts/charger/charger-1/resolved/search', { page: 1, size: 5 });
            expect(result).toEqual(mockContent);
        });
    });

    describe('getAlertsByCharger', () => {
        it('should call correct GET endpoint', async () => {
            const mockAlerts = [{ id: 9 }];
            api.get.mockResolvedValueOnce({ data: mockAlerts });

            const result = await alertService.getAlertsByCharger('charger-1');

            expect(api.get).toHaveBeenCalledWith('api/alerts/charger/charger-1');
            expect(result).toEqual(mockAlerts);
        });
    });

    describe('getChargerBySite', () => {
        it('should call summary endpoint', async () => {
            api.get.mockResolvedValueOnce({ data: [] });

            await alertService.getChargerBySite('site-1');

            expect(api.get).toHaveBeenCalledWith('api/alerts/summary/site/site-1');
        });
    });

    describe('searchAlerts', () => {
        it('should post to site search endpoint if siteId is provided and pass custom headers', async () => {
            api.post.mockResolvedValueOnce({ data: { data: 'results' } });

            const result = await alertService.searchAlerts('site-1', { page: 0 });

            expect(api.post).toHaveBeenCalledWith('api/alerts/site/site-1/search', { page: 0 }, { headers: { 'X-Site-Id': 'site-1' } });
            expect(result).toBe('results');
        });

        it('should post to global search endpoint if siteId is null', async () => {
            api.post.mockResolvedValueOnce({ data: { data: 'results' } });

            await alertService.searchAlerts(null, { page: 0 });

            expect(api.post).toHaveBeenCalledWith('api/alerts/search', { page: 0 }, {});
        });
    });

    describe('searchAlertsBySite', () => {
        it('should call site specific search POST endpoint and pass custom headers', async () => {
            api.post.mockResolvedValueOnce({ data: { data: 'results' } });

            const result = await alertService.searchAlertsBySite('site-1', { page: 2 });

            expect(api.post).toHaveBeenCalledWith('api/alerts/site/site-1/search', { page: 2 }, { headers: { 'X-Site-Id': 'site-1' } });
            expect(result).toBe('results');
        });
    });

    describe('exportAlerts', () => {
        it('should send post with responseType: blob and custom headers if siteId is provided', async () => {
            const mockBlob = new Blob(['csv-content'], { type: 'text/csv' });
            api.post.mockResolvedValueOnce({ data: mockBlob });

            const result = await alertService.exportAlerts({ severity: 'CRITICAL' }, 'site-123');

            expect(api.post).toHaveBeenCalledWith(
                'api/alerts/site/site-123/export',
                { severity: 'CRITICAL' },
                { responseType: 'blob', headers: { 'X-Site-Id': 'site-123' } }
            );
            expect(result).toBe(mockBlob);
        });

        it('should send post with responseType: blob and no custom headers if siteId is null', async () => {
            const mockBlob = new Blob(['csv-content'], { type: 'text/csv' });
            api.post.mockResolvedValueOnce({ data: mockBlob });

            const result = await alertService.exportAlerts({ severity: 'CRITICAL' });

            expect(api.post).toHaveBeenCalledWith(
                'api/alerts/export',
                { severity: 'CRITICAL' },
                { responseType: 'blob' }
            );
            expect(result).toBe(mockBlob);
        });
    });

    describe('resolveAlert', () => {
        it('should call post with encoded reason parameter in URL and custom headers if siteId is provided', async () => {
            api.post.mockResolvedValueOnce({ data: { data: 'success' } });

            const result = await alertService.resolveAlert(123, 'Fixed it!', 'site-456');

            expect(api.post).toHaveBeenCalledWith(
                'api/alerts/123/resolve?reason=Fixed%20it!',
                null,
                { headers: { 'X-Site-Id': 'site-456' } }
            );
            expect(result).toBe('success');
        });

        it('should call post with encoded reason parameter in URL and no custom headers if siteId is not provided', async () => {
            api.post.mockResolvedValueOnce({ data: { data: 'success' } });

            const result = await alertService.resolveAlert(123, 'Fixed it!');

            expect(api.post).toHaveBeenCalledWith(
                'api/alerts/123/resolve?reason=Fixed%20it!',
                null,
                {}
            );
            expect(result).toBe('success');
        });
    });
});
