import api from '../axiosConfig';
import { logError } from '../../utils/errorHandler';

const BASE_URL = 'api/alerts';

/**
 * Helper to read the currently selected siteId from localStorage.
 * Returns null if no site is selected.
 */
function getSelectedSiteId() {
    const siteId = localStorage.getItem('selectedSiteId');
    return (siteId && siteId !== 'ALL') ? siteId : null;
}

class AlertService {
    /**
     * Get alert summary for a specific site
     * GET /api/alerts/summary/site/{siteId}
     */
    async getAlertSummaryBySite(siteId) {
        try {
            const response = await api.get(`${BASE_URL}/summary/site/${siteId}`);
            return response.data?.data ?? response.data;
        } catch (error) {
            logError('AlertService.getAlertSummaryBySite', error);
            throw error;
        }
    }

    /**
     * Get all alerts for a specific site (including resolved)
     * GET /api/alerts/site/{siteId}/all
     */
    async getAllAlertsBySite(siteId) {
        try {
            const response = await api.get(`${BASE_URL}/site/${siteId}/all`);
            return Array.isArray(response.data) ? response.data : (response.data?.data ?? response.data ?? []);
        } catch (error) {
            logError('AlertService.getAllAlertsBySite', error);
            throw error;
        }
    }

    /**
     * Get all active (unresolved) alerts
     * Routes to /api/alerts/site/{siteId}/active when a site is selected,
     * otherwise falls back to /api/alerts/active.
     */
    async getActiveAlerts() {
        try {
            const siteId = getSelectedSiteId();
            const url = siteId
                ? `${BASE_URL}/site/${siteId}/active`
                : `${BASE_URL}/active`;
            const response = await api.get(url);
            return Array.isArray(response.data) ? response.data : (response.data?.data ?? response.data ?? []);
        } catch (error) {
            logError('AlertService.getActiveAlerts', error);
            throw error;
        }
    }

    async getCompanyAlertsStats() {
        try {
            const response = await api.get(`${BASE_URL}/summary/company`);
            return response.data;
        } catch (error) {
            logError('AlertService.getCompanyAlertsStats', error);
            throw error;
        }
    }

    /**
     * Get all resolved alerts for a specific charger
     * GET /api/alerts/charger/{chargerId}/resolved/search
     */
    async getResolvedAlerts() {
        try {
            const siteId = getSelectedSiteId();
            const url = siteId
                ? `${BASE_URL}/site/${siteId}/resolved`
                : `${BASE_URL}/resolved`;
            const response = await api.get(url);
            const data = Array.isArray(response.data) ? response.data : (response.data?.data ?? response.data ?? []);

            return Array.isArray(data) ? data.length : 0;
        } catch (error) {
            logError('AlertService.getResolvedAlerts', error);
            throw error;
        }
    }

    /**
     * Get all resolved alerts for a specific charger
     * GET /api/alerts/charger/{chargerId}/resolved/search
     */
    async getResolvedAlertsByCharger(
        chargerId,
        payload = { page: 0, size: 100 }
    ) {
        try {
            const response = await api.post(`${BASE_URL}/charger/${chargerId}/resolved/search`, payload);
            return (response.data?.data?.content ?? response.data?.data ?? []);

        } catch (error) {
            logError('AlertService.getResolvedAlertsByCharger', error);
            throw error;
        }
    }

    /**
     * Get alerts for a specific charger
     * GET /api/alerts/charger/{chargerId}
     */
    async getAlertsByCharger(chargerId) {
        try {
            const response = await api.get(`${BASE_URL}/charger/${chargerId}`);
            return Array.isArray(response.data) ? response.data : (response.data?.data ?? response.data ?? []);
        } catch (error) {
            logError('AlertService.getAlertsByCharger', error);
            throw error;
        }
    }

    async getChargerBySite(siteId) {
        try {
            const response = await api.get(`${BASE_URL}/summary/site/${siteId}`);
            return Array.isArray(response.data) ? response.data : (response.data?.data ?? response.data ?? []);
        } catch (error) {
            logError('AlertService.getChargerBySite', error);
            throw error;
        }
    }


    // /api/alerts/charger/{chargerId}/resolved/search

    /**
     * Search and filter alerts (Paginated)
     * Routes to /api/alerts/site/{siteId}/search when a site is selected,
     * otherwise falls back to /api/alerts/search.
     * @param {Object} payload - { page, size, keyword, severity, resolved, ... }
     */
    async searchAlerts(siteid, payload = { page: 0, size: 10 }) {
        try {
            const siteId = siteid;
            const url = siteId
                ? `${BASE_URL}/site/${siteId}/search`
                : `${BASE_URL}/search`;
            const config = {};
            if (siteId) {
                config.headers = { 'X-Site-Id': siteId };
            }
            const response = await api.post(url, payload, config);
            return response.data.data;
        } catch (error) {
            logError('AlertService.searchAlerts', error);
            throw error;
        }
    }

    /**
     * Search alerts specifically for a siteId
     * POST /api/alerts/site/{siteId}/search
     */
    async searchAlertsBySite(siteId, payload = { page: 0, size: 10 }) {
        try {
            const config = {};
            if (siteId) {
                config.headers = { 'X-Site-Id': siteId };
            }
            const response = await api.post(`${BASE_URL}/site/${siteId}/search`, payload, config);
            return response.data?.data ?? response.data;
        } catch (error) {
            logError('AlertService.searchAlertsBySite', error);
            throw error;
        }
    }

    /**
     * Export alerts to CSV
     * POST /api/alerts/export  (global)
     * POST /api/alerts/site/{siteId}/export  (site-scoped)
     * @param {Object} payload - { keyword, severity, type, startDate, endDate, ... }
     * @param {string|null} siteId - Optional explicit site ID override
     * @returns {Blob} The CSV file blob
     */
    async exportAlerts(payload = {}, siteId = null) {
        try {
            const resolvedSiteId = siteId || getSelectedSiteId();
            const url = resolvedSiteId
                ? `${BASE_URL}/site/${resolvedSiteId}/export`
                : `${BASE_URL}/export`;
            const config = { responseType: 'blob' };
            if (resolvedSiteId) {
                config.headers = { 'X-Site-Id': resolvedSiteId };
            }
            const response = await api.post(url, payload, config);
            return response.data;
        } catch (error) {
            logError('AlertService.exportAlerts', error);
            throw error;
        }
    }

    /**
     * Resolve an alert
     * POST /api/alerts/{alertId}/resolve
     * @param {number} alertId - The alert ID
     * @param {string} reason - Reason for resolving
     * @param {string|null} siteId - Optional site ID header override
     */
    async resolveAlert(alertId, reason, siteId = null) {
        try {
            const config = {};
            if (siteId) {
                config.headers = { 'X-Site-Id': siteId };
            }
            const response = await api.post(
                `${BASE_URL}/${alertId}/resolve?reason=${encodeURIComponent(reason)}`,
                null,
                config
            );
            return response.data.data;
        } catch (error) {
            logError('AlertService.resolveAlert', error);
            throw error;
        }
    }
}

const alertService = new AlertService();
export default alertService;
