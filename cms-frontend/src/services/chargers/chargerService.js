import api from '../axiosConfig';
import { logError } from '../../utils/errorHandler';

const BASE_URL = 'api/chargers';

/**
 * Helper to read the currently selected siteId from localStorage.
 */
function getSelectedSiteId() {
    const siteId = localStorage.getItem('selectedSiteId');
    return (siteId && siteId !== 'ALL') ? siteId : null;
}

const chargerService = {
    /**
     * Get all chargers
     * GET /api/chargers
     */
    async getAllChargers(forceGlobal = false) {
        try {
            const response = forceGlobal
                ? await api.get(BASE_URL, { headers: { 'X-Site-Id': 'ALL' } })
                : await api.get(BASE_URL);
            const rawData = response.data?.data ?? response.data;
            if (Array.isArray(rawData)) {
                return rawData;
            } else if (rawData && typeof rawData === 'object') {
                return Object.values(rawData);
            }
            return [];
        } catch (error) {
            logError('ChargerService.getAllChargers', error);
            throw error;
        }
    },

    /**
     * Search and filter chargers (Paginated)
     * POST /api/chargers/search
     * @param {Object} payload - { page, size, keyword, ...filters }
     */
    async searchChargers(payload = { page: 0, size: 10 }) {
        try {
            const siteId = getSelectedSiteId();
            if (siteId) payload.siteId = Number(siteId);
            const response = await api.post(`${BASE_URL}/search`, payload);
            return response.data.data;
        } catch (error) {
            logError('ChargerService.searchChargers', error);
            throw error;
        }
    },

    /**
     * Search and filter chargers with full status (Paginated)
     * POST /api/chargers/full-status/search
     * @param {Object} payload - { pageSize, page, sortDirection, keyword, ... }
     */
    async searchChargersFullStatus(payload = { page: 0, pageSize: 10 }) {
        try {
            const siteId = getSelectedSiteId();
            if (siteId) payload.siteId = Number(siteId);
            const response = await api.post(`${BASE_URL}/full-status/search`, payload);
            return response.data.data;
        } catch (error) {
            logError('ChargerService.searchChargersFullStatus', error);
            throw error;
        }
    },

    /**
     * Export chargers to CSV
     * POST /api/chargers/export  (global)
     * POST /api/chargers/site/{siteId}/export  (site-scoped)
     * @param {Object} payload - { keyword, connectionStatus, state, vendor, model, ... }
     * @returns {Blob} The CSV file blob
     */
    async exportChargers(payload = {}) {
        try {
            const siteId = getSelectedSiteId();
            const url = siteId
                ? `${BASE_URL}/site/${siteId}/export`
                : `${BASE_URL}/export`;
            const response = await api.post(url, payload, {
                responseType: 'blob'
            });
            return response.data;
        } catch (error) {
            logError('ChargerService.exportChargers', error);
            throw error;
        }
    },

    /**
     * Get charger by ID
     * GET /api/chargers/{id}
     */
    async getChargerById(chargerId) {
        try {
            const response = await api.get(`${BASE_URL}/${chargerId}`);
            return response.data.data;
        } catch (error) {
            logError('ChargerService.getChargerById', error);
            throw error;
        }
    },

    /**
     * Update charger status (enabled/disabled)
     * PUT /api/chargers/{chargerId}
     * @param {string} chargerId - The charger ID
     * @param {boolean} enabled - Whether the charger is enabled
     */
    async updateChargerStatus(chargerId, enabled) {
        try {
            const response = await api.put(`${BASE_URL}/${chargerId}`, { enabled });
            return response.data.data;
        } catch (error) {
            logError('ChargerService.updateChargerStatus', error);
            throw error;
        }
    },

    /**
     * Update charger details (full update)
     * PUT /api/chargers/{chargerId}
     * @param {string} chargerId - The charger ID (path param)
     * @param {Object} chargerData - { enabled, vendor, model, capacityKw, companyId, siteId }
     * Note: siteId & companyId are preserved from the existing record, not user-editable
     */
    async updateChargerDetails(chargerId, chargerData) {
        try {
            const response = await api.put(`${BASE_URL}/${chargerId}`, chargerData);
            return response.data.data;
        } catch (error) {
            logError('ChargerService.updateChargerDetails', error);
            throw error;
        }
    },

    /**
     * Add a new charger
     * POST /api/chargers
     * @param {Object} chargerData - { chargerId, vendor, model }
     */
    async addCharger(chargerData) {
        try {
            const response = await api.post(BASE_URL, chargerData);
            return response.data.data;
        } catch (error) {
            logError('ChargerService.addCharger', error);
            throw error;
        }
    },

    /**
     * Get OCPP message logs for a charger (Paginated Search)
     * POST /api/ocpp/logs/search
     * @param {Object} payload - Search criteria { chargerId, page, size, ... }
     */
    async getOcppLogs(payload) {
        try {
            const searchPayload = typeof payload === 'string' ? { chargerId: payload, page: 0, size: 50 } : payload;
            const response = await api.post(`api/ocpp/logs/search`, searchPayload);
            return response.data?.data;
        } catch (error) {
            logError('ChargerService.getOcppLogs', error);
            throw error;
        }
    },

    /**
     * Get unified OCPP activity stream (Logs + MeterValues + active transactions)
     * POST /api/ocpp/logs/activity
     * @param {Object} filterRequest - OcppMessageLogFilterRequest containing chargerId, page, size, messageTypes, etc.
     */
    async getOcppActivityStream(filterRequest) {
        try {
            const response = await api.post(`api/ocpp/logs/activity`, filterRequest);
            return response.data?.data;
        } catch (error) {
            logError('ChargerService.getOcppActivityStream', error);
            throw error;
        }
    },

    /**
     * Get meter values for a specific charger
     * GET /api/ocpp/meter-values/filter
     */
    async getMeterValuesFilter(chargerId, connectorId = null, transactionId = null) {
        try {
            let url = `api/ocpp/meter-values/filter?chargerId=${chargerId}`;
            if (connectorId) url += `&connectorId=${connectorId}`;
            if (transactionId) url += `&transactionId=${transactionId}`;
            const response = await api.get(url);
            return response.data?.data ?? response.data;
        } catch (error) {
            logError('ChargerService.getMeterValuesFilter', error);
            throw error;
        }
    },

    async getConnectorStatus(forceGlobal = false) {
        try {
            const siteId = forceGlobal ? null : getSelectedSiteId();
            const url = siteId
                ? `api/connectors/site/${siteId}/active`
                : 'api/connectors/status';
            const response = forceGlobal
                ? await api.get(url, { headers: { 'X-Site-Id': 'ALL' } })
                : await api.get(url);
            const rawData = response.data?.data ?? response.data;
            if (Array.isArray(rawData)) {
                return rawData;
            } else if (rawData && typeof rawData === 'object') {
                return Object.values(rawData);
            }
            return [];
        } catch (error) {
            logError('ChargerService.getConnectorStatus', error);
            throw error;
        }
    },

    /**
     * Get chargers by site ID
     * GET /api/chargers/site/{siteId}
     */
    async getChargersBySite(siteId) {
        try {
            const response = await api.get(`${BASE_URL}/site/${siteId}`);
            return Array.isArray(response.data) ? response.data : (response.data?.data ?? response.data ?? []);
        } catch (error) {
            logError('ChargerService.getChargersBySite', error);
            throw error;
        }
    },

    /**
     * Get connectors by site ID
     * GET /api/connectors/site/{siteId}/status
     */
    async getConnectorsStatusBySite(siteId) {
        try {
            const response = await api.get(`api/connectors/site/${siteId}/status`);
            return Array.isArray(response.data) ? response.data : (response.data?.data ?? response.data ?? []);
        } catch (error) {
            logError('ChargerService.getConnectorsStatusBySite', error);
            throw error;
        }
    },

    /**
     * Get chargers with full status (charger + connectors) by site ID
     * GET /api/chargers/site/{siteId}/full-status
     * Returns array of { charger, connectors } objects
     */
    async getFullStatusBySite(siteId) {
        try {
            const response = await api.get(`${BASE_URL}/site/${siteId}/full-status`);
            return Array.isArray(response.data) ? response.data : (response.data?.data ?? response.data ?? []);
        } catch (error) {
            logError('ChargerService.getFullStatusBySite', error);
            throw error;
        }
    },

    /**
     * Export OCPP message logs to CSV
     * POST /api/ocpp/logs/export  (global)
     * POST /api/ocpp/logs/site/{siteId}/export  (site-scoped)
     */
    async exportOcppLogs(payload = {}) {
        try {
            const siteId = getSelectedSiteId();
            const url = siteId
                ? `api/ocpp/logs/site/${siteId}/export`
                : `api/ocpp/logs/export`;
            const response = await api.post(url, payload, {
                responseType: 'blob'
            });
            return response.data;
        } catch (error) {
            logError('ChargerService.exportOcppLogs', error);
            throw error;
        }
    },

    /**
     * Remotely start charging session on a charger's connector
     * POST /api/ocpp/remote-start/{chargerId}?connectorId={connectorId}&idTag={idTag}
     */
    async remoteStart(chargerId, connectorId, idTag) {
        try {
            const response = await api.post(`api/ocpp/remote-start/${chargerId}?connectorId=${connectorId}&idTag=${idTag}`);
            return response.data;
        } catch (error) {
            logError('ChargerService.remoteStart', error);
            throw error;
        }
    }
};

export default chargerService;
