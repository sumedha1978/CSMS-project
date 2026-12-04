import { describe, it, expect, vi, beforeEach } from 'vitest';
import siteOverviewService from '../services/sites/siteOverviewService';
import api from '../services/axiosConfig';
import authService, { decodeJwt } from '../services/authService';

// Mock dependencies
vi.mock('../services/axiosConfig', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn()
    }
}));
vi.mock('../services/authService', () => ({
    default: {
        getToken: vi.fn()
    },
    decodeJwt: vi.fn()
}));

describe('SiteOverviewService', () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    describe('getCompanyId', () => {
        it('should return company ID from valid JWT token', () => {
            authService.getToken.mockReturnValueOnce('mock-jwt-token');
            vi.mocked(decodeJwt).mockReturnValueOnce({ cid: 456 });

            const result = siteOverviewService.getCompanyId();

            expect(authService.getToken).toHaveBeenCalled();
            expect(decodeJwt).toHaveBeenCalledWith('mock-jwt-token');
            expect(result).toBe(456);
        });

        it('should return null if token is not present', () => {
            authService.getToken.mockReturnValueOnce(null);

            const result = siteOverviewService.getCompanyId();

            expect(result).toBeNull();
            expect(decodeJwt).not.toHaveBeenCalled();
        });

        it('should return null if decoding throws error', () => {
            authService.getToken.mockReturnValueOnce('invalid-token');
            vi.mocked(decodeJwt).mockImplementationOnce(() => {
                throw new Error('Invalid token format');
            });

            const result = siteOverviewService.getCompanyId();

            expect(result).toBeNull();
        });
    });

    describe('getOverview', () => {
        it('should call get telemetry overview and return data', async () => {
            const mockData = { activeChargers: 10 };
            api.get.mockResolvedValueOnce({ data: { data: mockData } });

            const result = await siteOverviewService.getOverview();

            expect(api.get).toHaveBeenCalledWith('/api/v1/sites/telemetry/overview', { params: {} });
            expect(result).toEqual(mockData);
        });
    });

    describe('getInfrastructure', () => {
        it('should return per-site infrastructure telemetry array with default parameters', async () => {
            const mockInfra = [{ siteId: 1, currentDraw: 50 }];
            api.post.mockResolvedValueOnce({ data: mockInfra });

            const result = await siteOverviewService.getInfrastructure();

            expect(api.post).toHaveBeenCalledWith('/api/v1/sites/telemetry/infrastructure', {}, { params: {} });
            expect(result).toEqual(mockInfra);
        });

        it('should send page size and search filter correctly', async () => {
            const mockPage = { content: [{ siteId: 1, currentDraw: 50 }], totalElements: 1 };
            api.post.mockResolvedValueOnce({ data: mockPage });

            const result = await siteOverviewService.getInfrastructure({ page: 1, size: 5 }, { siteName: 'Test' });

            expect(api.post).toHaveBeenCalledWith(
                '/api/v1/sites/telemetry/infrastructure',
                { siteName: 'Test' },
                { params: { page: 1, size: 5 } }
            );
            expect(result).toEqual(mockPage);
        });
    });

    describe('getHealthRanking', () => {
        it('should return health ranking data', async () => {
            const mockRank = [{ siteName: 'Site A', score: 95 }];
            api.get.mockResolvedValueOnce({ data: mockRank });

            const result = await siteOverviewService.getHealthRanking();

            expect(api.get).toHaveBeenCalledWith('/api/v1/sites/telemetry/health-ranking', { params: {} });
            expect(result).toEqual(mockRank);
        });
    });

    describe('getDistribution', () => {
        it('should return distribution data', async () => {
            const mockDist = [{ siteId: 1, chargers: 5 }];
            api.get.mockResolvedValueOnce({ data: mockDist });

            const result = await siteOverviewService.getDistribution();

            expect(api.get).toHaveBeenCalledWith('/api/v1/sites/telemetry/distribution', { params: {} });
            expect(result).toEqual(mockDist);
        });
    });

    describe('getEnergyTrend', () => {
        it('should call energy-trend API with siteId and default empty params', async () => {
            api.get.mockResolvedValueOnce({ data: [] });

            await siteOverviewService.getEnergyTrend(123);

            expect(api.get).toHaveBeenCalledWith('/api/v1/sites/telemetry/123/energy-trend', {
                params: {}
            });
        });

        it('should support custom days parameter', async () => {
            api.get.mockResolvedValueOnce({ data: [] });

            await siteOverviewService.getEnergyTrend(123, 7);

            expect(api.get).toHaveBeenCalledWith('/api/v1/sites/telemetry/123/energy-trend', {
                params: { days: 7 }
            });
        });
    });

    describe('getEnergyForecast', () => {
        it('should call energy-forecast API with siteId and default empty params', async () => {
            api.get.mockResolvedValueOnce({ data: [] });

            await siteOverviewService.getEnergyForecast(123);

            expect(api.get).toHaveBeenCalledWith('/api/kpi/site/123/energy-forecast', {
                params: {}
            });
        });

        it('should support custom days parameter', async () => {
            api.get.mockResolvedValueOnce({ data: [] });

            await siteOverviewService.getEnergyForecast(123, 30);

            expect(api.get).toHaveBeenCalledWith('/api/kpi/site/123/energy-forecast', {
                params: { days: 30 }
            });
        });
    });

    describe('getHealthDegradation', () => {
        it('should fetch health degradation telemetry', async () => {
            const mockData = [{ siteName: 'Site B', drop: 15 }];
            api.get.mockResolvedValueOnce({ data: mockData });

            const result = await siteOverviewService.getHealthDegradation();

            expect(api.get).toHaveBeenCalledWith('/api/v1/sites/telemetry/health-degradation', { params: {} });
            expect(result).toEqual(mockData);
        });
    });

    describe('getHealthTrend', () => {
        it('should call health-trend with custom days', async () => {
            api.get.mockResolvedValueOnce({ data: [] });

            await siteOverviewService.getHealthTrend(123, 15);

            expect(api.get).toHaveBeenCalledWith('/api/v1/sites/telemetry/123/health-trend', {
                params: { days: 15 }
            });
        });
    });

    describe('getActiveAlertsBySite', () => {
        it('should fetch active alerts for siteId', async () => {
            const mockAlerts = [{ id: 10 }];
            api.get.mockResolvedValueOnce({ data: mockAlerts });

            const result = await siteOverviewService.getActiveAlertsBySite(123);

            expect(api.get).toHaveBeenCalledWith('/api/alerts/site/123/active');
            expect(result).toEqual(mockAlerts);
        });
    });

    describe('getActiveAlerts', () => {
        it('should fetch active alerts globally', async () => {
            const mockAlerts = [{ id: 11 }];
            api.get.mockResolvedValueOnce({ data: mockAlerts });

            const result = await siteOverviewService.getActiveAlerts();

            expect(api.get).toHaveBeenCalledWith('/api/alerts/active', { params: {} });
            expect(result).toEqual(mockAlerts);
        });
    });

    describe('getAllSites', () => {
        it('should fetch sites for company inferred from JWT token', async () => {
            vi.spyOn(siteOverviewService, 'getCompanyId').mockReturnValue(456);
            const mockSites = { content: [] };
            api.get.mockResolvedValueOnce({ data: mockSites });

            const result = await siteOverviewService.getAllSites({ page: 0 });

            expect(api.get).toHaveBeenCalledWith('/api/v1/sites', { params: { page: 0 } });
            expect(result).toEqual(mockSites);
        });

        it('should throw error if company ID is not found in token', async () => {
            vi.spyOn(siteOverviewService, 'getCompanyId').mockReturnValue(null);

            await expect(siteOverviewService.getAllSites()).rejects.toThrow('Company ID not found in token');
            expect(api.get).not.toHaveBeenCalled();
        });
    });

    describe('createSite', () => {
        it('should POST site data to global sites endpoint', async () => {
            vi.spyOn(siteOverviewService, 'getCompanyId').mockReturnValue(456);
            const payload = { name: 'Test Site' };
            const mockResponse = { id: 1, ...payload };
            api.post.mockResolvedValueOnce({ data: mockResponse });

            const result = await siteOverviewService.createSite(payload);

            expect(api.post).toHaveBeenCalledWith('/api/v1/sites', payload);
            expect(result).toEqual(mockResponse);
        });

        it('should throw error if company ID is not found in token', async () => {
            vi.spyOn(siteOverviewService, 'getCompanyId').mockReturnValue(null);

            await expect(siteOverviewService.createSite({ name: 'Test' })).rejects.toThrow('Company ID not found in token');
            expect(api.post).not.toHaveBeenCalled();
        });
    });
});
