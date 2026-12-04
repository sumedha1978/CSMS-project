import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import api from '../services/axiosConfig';
import chargerService from '../services/chargers/chargerService';
import { logError } from '../utils/errorHandler';

vi.mock('../services/axiosConfig', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
        put: vi.fn(),
        delete: vi.fn(),
    }
}));

vi.mock('../utils/errorHandler', () => ({
    logError: vi.fn()
}));

// Mock localStorage
const localStorageMock = (() => {
    let store = {};
    return {
        getItem: (key) => store[key] || null,
        setItem: (key, value) => { store[key] = value.toString(); },
        removeItem: (key) => { delete store[key]; },
        clear: () => { store = {}; }
    };
})();
Object.defineProperty(window, 'localStorage', { value: localStorageMock });

describe('chargerService', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        window.localStorage.clear();
    });

    describe('getAllChargers', () => {
        it('should return array when response.data is an array', async () => {
            const mockData = [{ chargerId: 'CH1' }, { chargerId: 'CH2' }];
            api.get.mockResolvedValueOnce({ data: mockData });

            const result = await chargerService.getAllChargers();

            expect(api.get).toHaveBeenCalledWith('api/chargers');
            expect(result).toEqual(mockData);
        });

        it('should handle nested data structure', async () => {
            const mockData = [{ chargerId: 'CH1' }];
            api.get.mockResolvedValueOnce({ data: { data: mockData } });

            const result = await chargerService.getAllChargers();

            expect(result).toEqual(mockData);
        });

        it('should fallback to empty array if response is empty', async () => {
            api.get.mockResolvedValueOnce({ data: null });
            const result = await chargerService.getAllChargers();
            expect(result).toEqual([]);
        });

        it('should log error and throw on failure', async () => {
            const mockError = new Error('Failed to get chargers');
            api.get.mockRejectedValueOnce(mockError);

            await expect(chargerService.getAllChargers()).rejects.toThrow('Failed to get chargers');
            expect(logError).toHaveBeenCalledWith('ChargerService.getAllChargers', mockError);
        });
    });

    describe('searchChargers', () => {
        it('should perform paginated search with default params when no siteId is in localStorage', async () => {
            const mockResponse = { data: { data: { content: [], totalElements: 0 } } };
            api.post.mockResolvedValueOnce(mockResponse);

            const result = await chargerService.searchChargers();

            expect(api.post).toHaveBeenCalledWith('api/chargers/search', { page: 0, size: 10 });
            expect(result).toEqual(mockResponse.data.data);
        });

        it('should automatically append siteId to payload if present in localStorage', async () => {
            window.localStorage.setItem('selectedSiteId', '123');
            const mockResponse = { data: { data: { content: [] } } };
            api.post.mockResolvedValueOnce(mockResponse);

            await chargerService.searchChargers({ page: 1, size: 5 });

            expect(api.post).toHaveBeenCalledWith('api/chargers/search', { page: 1, size: 5, siteId: 123 });
        });

        it('should log error and throw on failure', async () => {
            const mockError = new Error('Search failed');
            api.post.mockRejectedValueOnce(mockError);

            await expect(chargerService.searchChargers()).rejects.toThrow('Search failed');
            expect(logError).toHaveBeenCalledWith('ChargerService.searchChargers', mockError);
        });
    });

    describe('searchChargersFullStatus', () => {
        it('should perform paginated full-status search', async () => {
            const mockResponse = { data: { data: { content: [] } } };
            api.post.mockResolvedValueOnce(mockResponse);

            const result = await chargerService.searchChargersFullStatus();

            expect(api.post).toHaveBeenCalledWith('api/chargers/full-status/search', { page: 0, pageSize: 10 });
            expect(result).toEqual(mockResponse.data.data);
        });

        it('should append siteId from localStorage if present', async () => {
            window.localStorage.setItem('selectedSiteId', '456');
            const mockResponse = { data: { data: { content: [] } } };
            api.post.mockResolvedValueOnce(mockResponse);

            await chargerService.searchChargersFullStatus({ page: 2, pageSize: 20 });

            expect(api.post).toHaveBeenCalledWith('api/chargers/full-status/search', { page: 2, pageSize: 20, siteId: 456 });
        });

        it('should log error and throw on failure', async () => {
            const mockError = new Error('Full status search failed');
            api.post.mockRejectedValueOnce(mockError);

            await expect(chargerService.searchChargersFullStatus()).rejects.toThrow('Full status search failed');
            expect(logError).toHaveBeenCalledWith('ChargerService.searchChargersFullStatus', mockError);
        });
    });

    describe('exportChargers', () => {
        it('should call export endpoint with blob responseType and return raw blob response data', async () => {
            const mockBlob = new Blob(['csv content'], { type: 'text/csv' });
            api.post.mockResolvedValueOnce({ data: mockBlob });

            const result = await chargerService.exportChargers({ status: 'ACTIVE' });

            expect(api.post).toHaveBeenCalledWith('api/chargers/export', { status: 'ACTIVE' }, { responseType: 'blob' });
            expect(result).toEqual(mockBlob);
        });

        it('should log error and throw on failure', async () => {
            const mockError = new Error('Export failed');
            api.post.mockRejectedValueOnce(mockError);

            await expect(chargerService.exportChargers()).rejects.toThrow('Export failed');
            expect(logError).toHaveBeenCalledWith('ChargerService.exportChargers', mockError);
        });
    });

    describe('getChargerById', () => {
        it('should fetch charger by id', async () => {
            const mockCharger = { id: 1, chargerId: 'CH1' };
            api.get.mockResolvedValueOnce({ data: { data: mockCharger } });

            const result = await chargerService.getChargerById(1);

            expect(api.get).toHaveBeenCalledWith('api/chargers/1');
            expect(result).toEqual(mockCharger);
        });

        it('should log error and throw on failure', async () => {
            const mockError = new Error('Not found');
            api.get.mockRejectedValueOnce(mockError);

            await expect(chargerService.getChargerById(1)).rejects.toThrow('Not found');
            expect(logError).toHaveBeenCalledWith('ChargerService.getChargerById', mockError);
        });
    });

    describe('updateChargerStatus', () => {
        it('should call put to update status and return response.data.data', async () => {
            const mockResponse = { id: 1, enabled: true };
            api.put.mockResolvedValueOnce({ data: { data: mockResponse } });

            const result = await chargerService.updateChargerStatus(1, true);

            expect(api.put).toHaveBeenCalledWith('api/chargers/1', { enabled: true });
            expect(result).toEqual(mockResponse);
        });

        it('should log error and throw on failure', async () => {
            const mockError = new Error('Update status failed');
            api.put.mockRejectedValueOnce(mockError);

            await expect(chargerService.updateChargerStatus(1, false)).rejects.toThrow('Update status failed');
            expect(logError).toHaveBeenCalledWith('ChargerService.updateChargerStatus', mockError);
        });
    });

    describe('addCharger', () => {
        it('should add a new charger', async () => {
            const chargerData = { chargerId: 'CH1', vendor: 'Test' };
            api.post.mockResolvedValueOnce({ data: { data: chargerData } });

            const result = await chargerService.addCharger(chargerData);

            expect(api.post).toHaveBeenCalledWith('api/chargers', chargerData);
            expect(result).toEqual(chargerData);
        });

        it('should log error and throw on failure', async () => {
            const mockError = new Error('Add charger failed');
            api.post.mockRejectedValueOnce(mockError);

            await expect(chargerService.addCharger({})).rejects.toThrow('Add charger failed');
            expect(logError).toHaveBeenCalledWith('ChargerService.addCharger', mockError);
        });
    });

    describe('getOcppLogs', () => {
        it('should fetch OCPP logs for a charger with string parameter', async () => {
            const mockLogsResponse = { data: { data: { content: [{ messageId: '1' }] } } };
            api.post.mockResolvedValueOnce(mockLogsResponse);

            const result = await chargerService.getOcppLogs('CH1');

            expect(api.post).toHaveBeenCalledWith('api/ocpp/logs/search', { chargerId: 'CH1', page: 0, size: 50 });
            expect(result).toEqual(mockLogsResponse.data.data);
        });

        it('should fetch OCPP logs with object parameter', async () => {
            const mockLogsResponse = { data: { data: { content: [] } } };
            api.post.mockResolvedValueOnce(mockLogsResponse);

            const payload = { chargerId: 'CH1', page: 2, size: 10 };
            const result = await chargerService.getOcppLogs(payload);

            expect(api.post).toHaveBeenCalledWith('api/ocpp/logs/search', payload);
            expect(result).toEqual(mockLogsResponse.data.data);
        });

        it('should log error and throw on failure', async () => {
            const mockError = new Error('OCPP logs failed');
            api.post.mockRejectedValueOnce(mockError);

            await expect(chargerService.getOcppLogs('CH1')).rejects.toThrow('OCPP logs failed');
            expect(logError).toHaveBeenCalledWith('ChargerService.getOcppLogs', mockError);
        });
    });

    describe('getOcppActivityStream', () => {
        it('should call ocpp activity endpoint and return data', async () => {
            const mockResponse = { data: { data: [{ type: 'Log' }] } };
            api.post.mockResolvedValueOnce(mockResponse);

            const filterRequest = { chargerId: 'CH1', page: 0, size: 10 };
            const result = await chargerService.getOcppActivityStream(filterRequest);

            expect(api.post).toHaveBeenCalledWith('api/ocpp/logs/activity', filterRequest);
            expect(result).toEqual(mockResponse.data.data);
        });

        it('should log error and throw on failure', async () => {
            const mockError = new Error('Activity stream failed');
            api.post.mockRejectedValueOnce(mockError);

            await expect(chargerService.getOcppActivityStream({})).rejects.toThrow('Activity stream failed');
            expect(logError).toHaveBeenCalledWith('ChargerService.getOcppActivityStream', mockError);
        });
    });

    describe('getMeterValuesFilter', () => {
        it('should build query params correctly with all params', async () => {
            api.get.mockResolvedValueOnce({ data: { data: [] } });

            await chargerService.getMeterValuesFilter('CH1', 1, 123);

            expect(api.get).toHaveBeenCalledWith('api/ocpp/meter-values/filter?chargerId=CH1&connectorId=1&transactionId=123');
        });

        it('should build query params with only chargerId', async () => {
            api.get.mockResolvedValueOnce({ data: { data: [] } });

            await chargerService.getMeterValuesFilter('CH1');

            expect(api.get).toHaveBeenCalledWith('api/ocpp/meter-values/filter?chargerId=CH1');
        });

        it('should return raw response.data if data.data is undefined', async () => {
            const rawData = [{ val: 10 }];
            api.get.mockResolvedValueOnce({ data: rawData });

            const result = await chargerService.getMeterValuesFilter('CH1');

            expect(result).toEqual(rawData);
        });

        it('should log error and throw on failure', async () => {
            const mockError = new Error('Meter values failed');
            api.get.mockRejectedValueOnce(mockError);

            await expect(chargerService.getMeterValuesFilter('CH1')).rejects.toThrow('Meter values failed');
            expect(logError).toHaveBeenCalledWith('ChargerService.getMeterValuesFilter', mockError);
        });
    });

    describe('getConnectorStatus', () => {
        it('should fetch all connector status when no siteId is in localStorage', async () => {
            const mockStatus = [{ status: 'Available' }];
            api.get.mockResolvedValueOnce({ data: mockStatus });

            const result = await chargerService.getConnectorStatus();

            expect(api.get).toHaveBeenCalledWith('api/connectors/status');
            expect(result).toEqual(mockStatus);
        });

        it('should fetch site active connectors status when siteId is in localStorage', async () => {
            window.localStorage.setItem('selectedSiteId', '100');
            const mockStatus = [{ status: 'Charging' }];
            api.get.mockResolvedValueOnce({ data: { data: mockStatus } });

            const result = await chargerService.getConnectorStatus();

            expect(api.get).toHaveBeenCalledWith('api/connectors/site/100/active');
            expect(result).toEqual(mockStatus);
        });

        it('should log error and throw on failure', async () => {
            const mockError = new Error('Connector status failed');
            api.get.mockRejectedValueOnce(mockError);

            await expect(chargerService.getConnectorStatus()).rejects.toThrow('Connector status failed');
            expect(logError).toHaveBeenCalledWith('ChargerService.getConnectorStatus', mockError);
        });
    });

    describe('getChargersBySite', () => {
        it('should fetch chargers by siteId', async () => {
            const mockChargers = [{ id: 1, chargerId: 'C1' }];
            api.get.mockResolvedValueOnce({ data: mockChargers });

            const result = await chargerService.getChargersBySite(45);

            expect(api.get).toHaveBeenCalledWith('api/chargers/site/45');
            expect(result).toEqual(mockChargers);
        });

        it('should log error and throw on failure', async () => {
            const mockError = new Error('Chargers by site failed');
            api.get.mockRejectedValueOnce(mockError);

            await expect(chargerService.getChargersBySite(45)).rejects.toThrow('Chargers by site failed');
            expect(logError).toHaveBeenCalledWith('ChargerService.getChargersBySite', mockError);
        });
    });

    describe('getConnectorsStatusBySite', () => {
        it('should fetch connectors status by siteId', async () => {
            const mockConnectors = [{ id: 1, status: 'Occupied' }];
            api.get.mockResolvedValueOnce({ data: { data: mockConnectors } });

            const result = await chargerService.getConnectorsStatusBySite(45);

            expect(api.get).toHaveBeenCalledWith('api/connectors/site/45/status');
            expect(result).toEqual(mockConnectors);
        });

        it('should log error and throw on failure', async () => {
            const mockError = new Error('Connectors by site failed');
            api.get.mockRejectedValueOnce(mockError);

            await expect(chargerService.getConnectorsStatusBySite(45)).rejects.toThrow('Connectors by site failed');
            expect(logError).toHaveBeenCalledWith('ChargerService.getConnectorsStatusBySite', mockError);
        });
    });

    describe('getFullStatusBySite', () => {
        it('should fetch full status by siteId', async () => {
            const mockFullStatus = [{ charger: {}, connectors: [] }];
            api.get.mockResolvedValueOnce({ data: mockFullStatus });

            const result = await chargerService.getFullStatusBySite(45);

            expect(api.get).toHaveBeenCalledWith('api/chargers/site/45/full-status');
            expect(result).toEqual(mockFullStatus);
        });

        it('should log error and throw on failure', async () => {
            const mockError = new Error('Full status by site failed');
            api.get.mockRejectedValueOnce(mockError);

            await expect(chargerService.getFullStatusBySite(45)).rejects.toThrow('Full status by site failed');
            expect(logError).toHaveBeenCalledWith('ChargerService.getFullStatusBySite', mockError);
        });
    });
});
