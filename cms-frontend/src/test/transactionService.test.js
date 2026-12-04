import { describe, it, expect, vi, beforeEach } from 'vitest';
import api from '../services/axiosConfig';
import transactionService from '../services/transactions/transactionService';

// Mock the API client
vi.mock('../services/axiosConfig', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
    }
}));

// Mock the errorHandler to prevent console.errors during tests
vi.mock('../utils/errorHandler', () => ({
    logError: vi.fn()
}));

describe('transactionService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('getAllTransactions', () => {
        it('should return array when response.data is an array', async () => {
            const mockData = [{ id: 1, type: 'Start' }];
            api.get.mockResolvedValueOnce({ data: mockData });

            const result = await transactionService.getAllTransactions();

            expect(api.get).toHaveBeenCalledWith('api/ocpp/transactions');
            expect(result).toEqual(mockData);
        });

        it('should return array when response.data.data is an array', async () => {
            const mockData = [{ id: 1, type: 'Start' }];
            api.get.mockResolvedValueOnce({ data: { data: mockData } });

            const result = await transactionService.getAllTransactions();

            expect(result).toEqual(mockData);
        });

        it('should return array when response.data.data.content is an array', async () => {
            const mockData = [{ id: 1, type: 'Start' }];
            api.get.mockResolvedValueOnce({ data: { data: { content: mockData } } });

            const result = await transactionService.getAllTransactions();

            expect(result).toEqual(mockData);
        });

        it('should return array when response.data.content is an array', async () => {
            const mockData = [{ id: 1, type: 'Start' }];
            api.get.mockResolvedValueOnce({ data: { content: mockData } });

            const result = await transactionService.getAllTransactions();

            expect(result).toEqual(mockData);
        });

        it('should handle API errors', async () => {
            const error = new Error('API Error');
            api.get.mockRejectedValueOnce(error);

            await expect(transactionService.getAllTransactions()).rejects.toThrow('API Error');
        });
    });

    describe('searchTransactions', () => {
        it('should post with default payload and return data', async () => {
            const mockResponse = { data: { data: { content: [], totalElements: 0 } } };
            api.post.mockResolvedValueOnce(mockResponse);

            const result = await transactionService.searchTransactions();

            expect(api.post).toHaveBeenCalledWith('api/ocpp/transactions/search', { page: 0, size: 10 });
            expect(result).toEqual(mockResponse.data.data);
        });

        it('should post with custom payload', async () => {
            const mockResponse = { data: { data: { content: [], totalElements: 0 } } };
            const payload = { page: 1, size: 20, status: 'Active' };
            api.post.mockResolvedValueOnce(mockResponse);

            const result = await transactionService.searchTransactions(payload);

            expect(api.post).toHaveBeenCalledWith('api/ocpp/transactions/search', payload);
            expect(result).toEqual(mockResponse.data.data);
        });
    });

    describe('getTransactionById', () => {
        it('should fetch transaction by id', async () => {
            const mockTransaction = { id: 123, status: 'Charging' };
            api.get.mockResolvedValueOnce({ data: { data: mockTransaction } });

            const result = await transactionService.getTransactionById(123);

            expect(api.get).toHaveBeenCalledWith('api/ocpp/transaction/123');
            expect(result).toEqual(mockTransaction);
        });
    });

    describe('getMeterValues', () => {
        it('should fetch meter values for a transaction', async () => {
            const mockMeterValues = [{ value: 10 }, { value: 20 }];
            api.get.mockResolvedValueOnce({ data: mockMeterValues });

            const result = await transactionService.getMeterValues(123);

            expect(api.get).toHaveBeenCalledWith('api/ocpp/meter-values/123');
            expect(result).toEqual(mockMeterValues);
        });
        
        it('should handle nested data structure for meter values', async () => {
            const mockMeterValues = [{ value: 10 }, { value: 20 }];
            api.get.mockResolvedValueOnce({ data: { data: mockMeterValues } });

            const result = await transactionService.getMeterValues(123);

            expect(result).toEqual(mockMeterValues);
        });
    });

    describe('getCustomerBilling', () => {
        it('should fetch customer billing', async () => {
            const mockBilling = { customerId: 1, invoices: [] };
            api.get.mockResolvedValueOnce({ data: { data: mockBilling } });

            const result = await transactionService.getCustomerBilling(1);

            expect(api.get).toHaveBeenCalledWith('api/billing/customer/1');
            expect(result).toEqual(mockBilling);
        });
    });

    describe('getBillingByTransaction', () => {
        it('should fetch billing by transaction', async () => {
            const mockBilling = { transactionId: 123, amount: 50 };
            api.get.mockResolvedValueOnce({ data: { data: mockBilling } });

            const result = await transactionService.getBillingByTransaction(123);

            expect(api.get).toHaveBeenCalledWith('api/billing/transaction/123');
            expect(result).toEqual(mockBilling);
        });
    });

    describe('getAllBills', () => {
        it('should fetch all bills', async () => {
            const mockBills = [{ id: 1 }, { id: 2 }];
            api.get.mockResolvedValueOnce({ data: mockBills });

            const result = await transactionService.getAllBills();

            expect(api.get).toHaveBeenCalledWith('api/billing/all');
            expect(result).toEqual(mockBills);
        });
    });
});
