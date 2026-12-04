import { describe, it, expect, vi, beforeEach } from 'vitest';
import api from '../services/axiosConfig';
import kpiService from '../services/energyKpiService';

vi.mock('../services/axiosConfig', () => ({
    default: {
        get: vi.fn(),
    }
}));

vi.mock('../utils/errorHandler', () => ({
    logError: vi.fn()
}));

vi.mock('../utils/dateUtils', () => ({
    getUserTimezone: vi.fn(() => 'UTC')
}));

describe('energyKpiService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('getEnergyConsumption', () => {
        it('should return data when response.data is an array', async () => {
            const mockData = [{ date: '2023-01-01', energy: 10 }];
            api.get.mockResolvedValueOnce({ data: mockData });

            const result = await kpiService.getEnergyConsumption(7);

            expect(api.get).toHaveBeenCalledWith('api/kpi/energy-consumption', { 
                params: { days: 7, timezone: 'UTC' } 
            });
            expect(result).toEqual(mockData);
        });

        it('should return data when response.data.data is an array', async () => {
            const mockData = [{ date: '2023-01-01', energy: 10 }];
            api.get.mockResolvedValueOnce({ data: { data: mockData } });

            const result = await kpiService.getEnergyConsumption(7);

            expect(result).toEqual(mockData);
        });

        it('should return todayHourlyConsumption when days is 1', async () => {
            const mockHourly = [{ date: '2023-01-01T10:00:00', energy: 1 }];
            api.get.mockResolvedValueOnce({ data: { todayHourlyConsumption: mockHourly } });

            const result = await kpiService.getEnergyConsumption(1);

            expect(result).toEqual(mockHourly);
        });

        it('should return wrapped todayHourlyConsumption when days is 1 and it is not an array', async () => {
            const mockHourly = { date: '2023-01-01T10:00:00', energy: 1 };
            api.get.mockResolvedValueOnce({ data: { todayHourlyConsumption: mockHourly } });

            const result = await kpiService.getEnergyConsumption(1);

            expect(result).toEqual([mockHourly]);
        });

        it('should return dailyConsumption when days is not 1', async () => {
            const mockDaily = [{ date: '2023-01-01', energy: 10 }];
            api.get.mockResolvedValueOnce({ data: { dailyConsumption: mockDaily } });

            const result = await kpiService.getEnergyConsumption(7);

            expect(result).toEqual(mockDaily);
        });

        it('should return empty array when no data found', async () => {
            api.get.mockResolvedValueOnce({ data: {} });

            const result = await kpiService.getEnergyConsumption(7);

            expect(result).toEqual([]);
        });

        it('should hit site-specific endpoint when siteId is passed and not ALL', async () => {
            const mockData = [{ date: '2023-01-01', energy: 10 }];
            api.get.mockResolvedValueOnce({ data: mockData });

            const result = await kpiService.getEnergyConsumption(7, 'site-123');

            expect(api.get).toHaveBeenCalledWith('api/kpi/site/site-123/energy-consumption', { 
                params: { days: 7, timezone: 'UTC' } 
            });
            expect(result).toEqual(mockData);
        });

        it('should hit global endpoint when siteId is ALL', async () => {
            const mockData = [{ date: '2023-01-01', energy: 10 }];
            api.get.mockResolvedValueOnce({ data: mockData });

            const result = await kpiService.getEnergyConsumption(7, 'ALL');

            expect(api.get).toHaveBeenCalledWith('api/kpi/energy-consumption', { 
                params: { days: 7, timezone: 'UTC' } 
            });
            expect(result).toEqual(mockData);
        });

        it('should log and throw error on failure', async () => {
            const error = new Error('API Error');
            api.get.mockRejectedValueOnce(error);

            await expect(kpiService.getEnergyConsumption(7)).rejects.toThrow('API Error');
        });
    });
});
