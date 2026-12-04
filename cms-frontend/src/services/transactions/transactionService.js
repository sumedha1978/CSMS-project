import api from '../axiosConfig';
import { logError } from '../../utils/errorHandler';

const OCPP_BASE_URL = 'api/ocpp';
const BILLING_BASE_URL = 'api/billing';

/**
 * Helper to read the currently selected siteId from localStorage.
 * Returns null if no site is selected.
 */
function getSelectedSiteId() {
    const siteId = localStorage.getItem('selectedSiteId');
    return (siteId && siteId !== 'ALL') ? siteId : null;
}

/**
 * Extracts transactions/bills array robustly from various response payloads.
 */
function extractArray(data) {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.data?.content)) return data.data.content;
    if (Array.isArray(data?.content)) return data.content;
    return [];
}

const transactionService = {
    /**
     * Get all OCPP transactions
     * @param {string|null} siteId - Explicit site ID filter (optional)
     * @returns {Promise<Array>} Array of all transactions
     */
    async getAllTransactions(siteId = null) {
        try {
            const resolvedSiteId = siteId || getSelectedSiteId();
            const url = resolvedSiteId
                ? `${OCPP_BASE_URL}/site/${resolvedSiteId}/transactions`
                : `${OCPP_BASE_URL}/transactions`;
            
            const response = await api.get(url);
            return extractArray(response.data);
        } catch (error) {
            logError('TransactionService.getAllTransactions', error);
            throw error;
        }
    },

    /**
     * Get Transaction KPI summary (Total, Completed, Active, Energy, Duration, etc.)
     * GET /api/ocpp/site/{siteId}/transactions/kpi or /api/ocpp/transactions/kpi
     * Parameters: days, startDate, endDate
     */
    async getTransactionKPI(options = {}) {
        try {
            const siteId = getSelectedSiteId();
            const url = siteId
                ? `${OCPP_BASE_URL}/site/${siteId}/transactions/kpi`
                : `${OCPP_BASE_URL}/transactions/kpi`;
            
            const params = {};
            if (typeof options === 'object' && options !== null) {
                if (options.days !== undefined && options.days !== null) {
                    params.days = options.days;
                }
                if (options.startDate) params.startDate = options.startDate;
                if (options.endDate) params.endDate = options.endDate;
            } else if (options !== undefined && options !== null) {
                params.days = options;
            }

            const response = await api.get(url, { params });
            return response.data?.data ?? response.data;
        } catch (error) {
            logError('TransactionService.getTransactionKPI', error);
            throw error;
        }
    },

    /**
     * Search and filter transactions (Paginated)
     * Routes to /api/ocpp/site/{siteId}/transactions/search when a site is selected,
     * otherwise falls back to /api/ocpp/transactions/search.
     */
    async searchTransactions(payload = { page: 0, size: 10 }) {
        try {
            const siteId = getSelectedSiteId();
            const url = siteId
                ? `${OCPP_BASE_URL}/site/${siteId}/transactions/search`
                : `${OCPP_BASE_URL}/transactions/search`;
            const response = await api.post(url, payload);
            return response.data.data;
        } catch (error) {
            logError('TransactionService.searchTransactions', error);
            throw error;
        }
    },

    /**
     * Export transactions to CSV
     * POST /api/ocpp/transactions/export
     */
    async exportTransactions(payload = {}) {
        try {
            const siteId = getSelectedSiteId();
            const url = siteId 
                ? `${OCPP_BASE_URL}/site/${siteId}/transactions/export`
                : `${OCPP_BASE_URL}/transactions/export`;
                
            const response = await api.post(url, payload, {
                responseType: 'blob'
            });
            return response.data;
        } catch (error) {
            logError('TransactionService.exportTransactions', error);
            throw error;
        }
    },

    /**
     * Get a single transaction by ID
     * @param {number} transactionId - The transaction ID
     * @returns {Promise<Object>} Transaction details
     */
    async getTransactionById(transactionId) {
        try {
            const response = await api.get(`${OCPP_BASE_URL}/transaction/${transactionId}`);
            return response.data.data;
        } catch (error) {
            logError('TransactionService.getTransactionById', error);
            throw error;
        }
    },

    /**
     * Get meter values for a transaction
     * @param {number} transactionId - The transaction ID
     * @returns {Promise<Array>} Array of meter values
     */
    async getMeterValues(transactionId) {
        try {
            const response = await api.get(`${OCPP_BASE_URL}/meter-values/${transactionId}`);
            return extractArray(response.data);
        } catch (error) {
            logError('TransactionService.getMeterValues', error);
            throw error;
        }
    },

    /**
     * Get billing info for a customer (includes all invoices)
     * @param {number} customerId - The customer ID
     * @returns {Promise<Object>} Customer billing data with invoices
     */
    async getCustomerBilling(customerId) {
        try {
            const response = await api.get(`${BILLING_BASE_URL}/customer/${customerId}`);
            return response.data.data;
        } catch (error) {
            logError('TransactionService.getCustomerBilling', error);
            throw error;
        }
    },

    /**
     * Get billing info for a specific transaction
     * @param {number} transactionId - The transaction ID
     * @returns {Promise<Object>} Invoice/billing data for the transaction
     */
    async getBillingByTransaction(transactionId) {
        try {
            const response = await api.get(`${BILLING_BASE_URL}/transaction/${transactionId}`);
            return response.data.data;
        } catch (error) {
            logError('TransactionService.getBillingByTransaction', error);
            throw error;
        }
    },

    /**
     * Get all billing records
     * Routes to /api/billing/site/{siteId}/all when a site is selected,
     * otherwise falls back to /api/billing/all.
     * @returns {Promise<Array>} Array of all bills
     */
    async getAllBills() {
        try {
            const siteId = getSelectedSiteId();
            const url = siteId
                ? `${BILLING_BASE_URL}/site/${siteId}/all`
                : `${BILLING_BASE_URL}/all`;
            const response = await api.get(url);
            return extractArray(response.data);
        } catch (error) {
            logError('TransactionService.getAllBills', error);
            throw error;
        }
    },

    /**
     * Get all billing records for a site
     * GET /api/billing/site/{siteId}/all
     */
    async getBillsBySiteId(siteId) {
        try {
            const response = await api.get(`${BILLING_BASE_URL}/site/${siteId}/all`);
            return extractArray(response.data);
        } catch (error) {
            logError('TransactionService.getBillsBySiteId', error);
            throw error;
        }
    },

    /**
     * Search and filter billing records (Paginated)
     * @param {object} payload - Filter criteria
     * @returns {Promise<object>} Paginated billing data
     */
    async searchBilling(payload = { page: 0, size: 10 }) {
        try {
            const siteId = getSelectedSiteId();
            const url = siteId
                ? `${BILLING_BASE_URL}/site/${siteId}/search`
                : `${BILLING_BASE_URL}/search`;
            const response = await api.post(url, payload);
            return response.data.data;
        } catch (error) {
            logError('TransactionService.searchBilling', error);
            throw error;
        }
    },

    /**
     * Export billing records to CSV
     */
    async exportBilling(payload = {}) {
        try {
            const siteId = getSelectedSiteId();
            const url = siteId
                ? `${BILLING_BASE_URL}/site/${siteId}/export`
                : `${BILLING_BASE_URL}/export`;
            const response = await api.post(url, payload, {
                responseType: 'blob'
            });
            return response.data;
        } catch (error) {
            logError('TransactionService.exportBilling', error);
            throw error;
        }
    },

    /**
     * Remotely stop a charging session
     * POST /api/ocpp/remote-stop/{chargerId}/{transactionId}
     */
    async remoteStop(chargerId, transactionId) {
        try {
            const response = await api.post(`${OCPP_BASE_URL}/remote-stop/${chargerId}/${transactionId}`);
            return response.data;
        } catch (error) {
            logError('TransactionService.remoteStop', error);
            throw error;
        }
    }
};

export default transactionService;
