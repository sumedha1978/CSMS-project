import api from '../axiosConfig';
import { logError } from '../../utils/errorHandler';

class CustomerService {
    /**
     * Get all customers
     * GET /api/customers
     */
    async getAllCustomers() {
        try {
            const response = await api.get('api/customers');
            return Array.isArray(response.data) ? response.data : (response.data?.data ?? response.data ?? []);
        } catch (error) {
            logError('CustomerService.getAllCustomers', error);
            throw error;
        }
    }

    /**
     * Search and filter customers (Paginated)
     * POST /api/customers/search
     */
    async searchCustomers(payload = { page: 0, size: 10 }) {
        try {
            const response = await api.post('api/customers/search', payload);
            return response.data.data;
        } catch (error) {
            logError('CustomerService.searchCustomers', error);
            throw error;
        }
    }

    /**
     * Get customer by ID
     * GET /api/customers/{id}
     */
    async getCustomerById(customerId) {
        try {
            const response = await api.get(`api/customers/${customerId}`);
            return response.data.data;
        } catch (error) {
            logError('CustomerService.getCustomerById', error);
            throw error;
        }
    }

    /**
     * Get billing info for a customer
     * GET /api/billing/customer/{customerId}
     * Returns: { customerId, totalEnergyKwh, totalAmount, invoices[] }
     */
    async getCustomerBilling(customerId) {
        try {
            const response = await api.get(`api/billing/customer/${customerId}`);
            return response.data.data;
        } catch (error) {
            logError('CustomerService.getCustomerBilling', error);
            throw error;
        }
    }

    /**
     * Delete a customer
     * DELETE /api/customers/{id}
     */
    async deleteCustomer(customerId) {
        try {
            const response = await api.delete(`api/customers/${customerId}`);
            return response.data.data;
        } catch (error) {
            logError('CustomerService.deleteCustomer', error);
            throw error;
        }
    }
}

const customerService = new CustomerService();
export default customerService;
