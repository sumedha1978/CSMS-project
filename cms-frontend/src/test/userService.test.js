import { describe, it, expect, vi, beforeEach } from 'vitest';
import userService from '../services/users/userService';
import api from '../services/axiosConfig';
import { logError } from '../utils/errorHandler';

// Mock api
vi.mock('../services/axiosConfig', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
        put: vi.fn(),
        patch: vi.fn(),
        delete: vi.fn(),
    }
}));

// Mock errorHandler
vi.mock('../utils/errorHandler', () => ({
    logError: vi.fn(),
}));

describe('UserService', () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    describe('getAllUsers', () => {
        it('should call api.get with correct URL and return data.data', async () => {
            const mockUsers = [{ id: 1, name: 'Alice' }, { id: 2, name: 'Bob' }];
            api.get.mockResolvedValueOnce({ data: { data: mockUsers } });

            const result = await userService.getAllUsers();

            expect(api.get).toHaveBeenCalledWith('api/users');
            expect(result).toEqual(mockUsers);
        });

        it('should log error and throw on failure', async () => {
            const mockError = new Error('Network Error');
            api.get.mockRejectedValueOnce(mockError);

            await expect(userService.getAllUsers()).rejects.toThrow('Network Error');
            expect(logError).toHaveBeenCalledWith('UserService.getAllUsers', mockError);
        });
    });

    describe('getCurrentUser', () => {
        it('should call api.get with /me and return response.data.data', async () => {
            const mockUser = { id: 1, name: 'Alice' };
            api.get.mockResolvedValueOnce({ data: { data: mockUser } });

            const result = await userService.getCurrentUser();

            expect(api.get).toHaveBeenCalledWith('api/users/me');
            expect(result).toEqual(mockUser);
        });

        it('should fallback to response.data if response.data.data is undefined', async () => {
            const mockUser = { id: 1, name: 'Alice' };
            api.get.mockResolvedValueOnce({ data: mockUser });

            const result = await userService.getCurrentUser();

            expect(api.get).toHaveBeenCalledWith('api/users/me');
            expect(result).toEqual(mockUser);
        });

        it('should log error and throw on failure', async () => {
            const mockError = new Error('Unauthorized');
            api.get.mockRejectedValueOnce(mockError);

            await expect(userService.getCurrentUser()).rejects.toThrow('Unauthorized');
            expect(logError).toHaveBeenCalledWith('UserService.getCurrentUser', mockError);
        });
    });

    describe('searchUsers', () => {
        it('should call api.post with default pagination options if no payload provided', async () => {
            const mockResults = { content: [{ id: 1 }] };
            api.post.mockResolvedValueOnce({ data: { data: mockResults } });

            const result = await userService.searchUsers();

            expect(api.post).toHaveBeenCalledWith('api/users/search', { page: 0, size: 10 });
            expect(result).toEqual(mockResults);
        });

        it('should call api.post with custom payload', async () => {
            const customPayload = { page: 2, size: 5, role: 'ADMIN' };
            const mockResults = { content: [{ id: 1 }] };
            api.post.mockResolvedValueOnce({ data: { data: mockResults } });

            const result = await userService.searchUsers(customPayload);

            expect(api.post).toHaveBeenCalledWith('api/users/search', customPayload);
            expect(result).toEqual(mockResults);
        });

        it('should log error and throw on failure', async () => {
            const mockError = new Error('Bad Request');
            api.post.mockRejectedValueOnce(mockError);

            await expect(userService.searchUsers()).rejects.toThrow('Bad Request');
            expect(logError).toHaveBeenCalledWith('UserService.searchUsers', mockError);
        });
    });

    describe('getUserById', () => {
        it('should call api.get with userId in URL and return data.data', async () => {
            const mockUser = { id: 42, name: 'Charlie' };
            api.get.mockResolvedValueOnce({ data: { data: mockUser } });

            const result = await userService.getUserById(42);

            expect(api.get).toHaveBeenCalledWith('api/users/42');
            expect(result).toEqual(mockUser);
        });

        it('should log error and throw on failure', async () => {
            const mockError = new Error('Not Found');
            api.get.mockRejectedValueOnce(mockError);

            await expect(userService.getUserById(42)).rejects.toThrow('Not Found');
            expect(logError).toHaveBeenCalledWith('UserService.getUserById', mockError);
        });
    });

    describe('createUser', () => {
        it('should call api.post with userData and return data.data', async () => {
            const userData = { email: 'new@user.com', name: 'New User', role: 'OPERATOR' };
            const createdUser = { id: 100, ...userData };
            api.post.mockResolvedValueOnce({ data: { data: createdUser } });

            const result = await userService.createUser(userData);

            expect(api.post).toHaveBeenCalledWith('api/users', userData);
            expect(result).toEqual(createdUser);
        });

        it('should log error and throw on failure', async () => {
            const userData = { email: 'invalid' };
            const mockError = new Error('Validation Error');
            api.post.mockRejectedValueOnce(mockError);

            await expect(userService.createUser(userData)).rejects.toThrow('Validation Error');
            expect(logError).toHaveBeenCalledWith('UserService.createUser', mockError);
        });
    });

    describe('updateUser', () => {
        it('should call api.put with userId and userData, and return data.data', async () => {
            const userData = { name: 'Updated Name', role: 'ADMIN' };
            const updatedUser = { id: 10, ...userData };
            api.put.mockResolvedValueOnce({ data: { data: updatedUser } });

            const result = await userService.updateUser(10, userData);

            expect(api.put).toHaveBeenCalledWith('api/users/10', userData);
            expect(result).toEqual(updatedUser);
        });

        it('should log error and throw on failure', async () => {
            const userData = { name: 'Updated Name' };
            const mockError = new Error('Conflict');
            api.put.mockRejectedValueOnce(mockError);

            await expect(userService.updateUser(10, userData)).rejects.toThrow('Conflict');
            expect(logError).toHaveBeenCalledWith('UserService.updateUser', mockError);
        });
    });

    describe('updateUserStatus', () => {
        it('should call api.patch with query param and return data.data', async () => {
            const mockResponse = { id: 10, status: 'INACTIVE' };
            api.patch.mockResolvedValueOnce({ data: { data: mockResponse } });

            const result = await userService.updateUserStatus(10, 'INACTIVE');

            expect(api.patch).toHaveBeenCalledWith('api/users/10/status?status=INACTIVE');
            expect(result).toEqual(mockResponse);
        });

        it('should log error and throw on failure', async () => {
            const mockError = new Error('Patch Failed');
            api.patch.mockRejectedValueOnce(mockError);

            await expect(userService.updateUserStatus(10, 'ACTIVE')).rejects.toThrow('Patch Failed');
            expect(logError).toHaveBeenCalledWith('UserService.updateUserStatus', mockError);
        });
    });

    describe('deleteUser', () => {
        it('should call api.delete and return data.data', async () => {
            const mockResponse = { success: true };
            api.delete.mockResolvedValueOnce({ data: { data: mockResponse } });

            const result = await userService.deleteUser(15);

            expect(api.delete).toHaveBeenCalledWith('api/users/15');
            expect(result).toEqual(mockResponse);
        });

        it('should log error and throw on failure', async () => {
            const mockError = new Error('Delete Failed');
            api.delete.mockRejectedValueOnce(mockError);

            await expect(userService.deleteUser(15)).rejects.toThrow('Delete Failed');
            expect(logError).toHaveBeenCalledWith('UserService.deleteUser', mockError);
        });
    });

    describe('resetPassword', () => {
        it('should call api.post with urlencoded parameters and headers', async () => {
            const mockResponse = { success: true };
            api.post.mockResolvedValueOnce({ data: { data: mockResponse } });

            const result = await userService.resetPassword('test@user.com', 'newPassword123');

            expect(api.post).toHaveBeenCalledWith(
                'auth/forgetPassword',
                expect.any(URLSearchParams),
                { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
            );

            // Verify params content
            const callArgs = api.post.mock.calls[0];
            const urlParams = callArgs[1];
            expect(urlParams.get('email')).toBe('test@user.com');
            expect(urlParams.get('password')).toBe('newPassword123');
            expect(result).toEqual(mockResponse);
        });

        it('should log error and throw on failure', async () => {
            const mockError = new Error('Forgot Password Failed');
            api.post.mockRejectedValueOnce(mockError);

            await expect(userService.resetPassword('test@user.com', 'pwd')).rejects.toThrow('Forgot Password Failed');
            expect(logError).toHaveBeenCalledWith('UserService.resetPassword', mockError);
        });
    });
});
