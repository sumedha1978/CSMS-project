import { describe, it, expect, vi, beforeEach } from 'vitest';
import api from '../services/axiosConfig';
import customerService from '../services/customers/customerService';

vi.mock('../services/axiosConfig', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
        delete: vi.fn(),
    }
}));

vi.mock('../utils/errorHandler', () => ({
    logError: vi.fn()
}));

describe('customerService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('getAllCustomers', () => {
        it('should fetch all customers', async () => {
            const mockCustomers = [{ id: 1, name: 'John' }];
            api.get.mockResolvedValueOnce({ data: mockCustomers });

            const result = await customerService.getAllCustomers();

            expect(api.get).toHaveBeenCalledWith('api/customers');
            expect(result).toEqual(mockCustomers);
        });

        it('should handle nested response structure', async () => {
            const mockCustomers = [{ id: 1, name: 'John' }];
            api.get.mockResolvedValueOnce({ data: { data: mockCustomers } });

            const result = await customerService.getAllCustomers();

            expect(result).toEqual(mockCustomers);
        });
    });

    describe('searchCustomers', () => {
        it('should perform paginated search', async () => {
            const mockResponse = { data: { data: { content: [], totalElements: 0 } } };
            const payload = { page: 0, size: 10 };
            api.post.mockResolvedValueOnce(mockResponse);

            const result = await customerService.searchCustomers(payload);

            expect(api.post).toHaveBeenCalledWith('api/customers/search', payload);
            expect(result).toEqual(mockResponse.data.data);
        });
    });

    describe('getCustomerById', () => {
        it('should fetch customer by id', async () => {
            const mockCustomer = { id: 1, name: 'John' };
            api.get.mockResolvedValueOnce({ data: { data: mockCustomer } });

            const result = await customerService.getCustomerById(1);

            expect(api.get).toHaveBeenCalledWith('api/customers/1');
            expect(result).toEqual(mockCustomer);
        });
    });

    describe('getCustomerBilling', () => {
        it('should fetch customer billing', async () => {
            const mockBilling = { customerId: 1, invoices: [] };
            api.get.mockResolvedValueOnce({ data: { data: mockBilling } });

            const result = await customerService.getCustomerBilling(1);

            expect(api.get).toHaveBeenCalledWith('api/billing/customer/1');
            expect(result).toEqual(mockBilling);
        });
    });

    describe('deleteCustomer', () => {
        it('should delete a customer', async () => {
            const mockResponse = { data: { data: { success: true } } };
            api.delete.mockResolvedValueOnce(mockResponse);

            const result = await customerService.deleteCustomer(1);

            expect(api.delete).toHaveBeenCalledWith('api/customers/1');
            expect(result).toEqual(mockResponse.data.data);
        });
    });
});
