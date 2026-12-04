import api from '../axiosConfig';
import { logError } from '../../utils/errorHandler';

const BASE_URL = 'api/users';

const userService = {
    /**
     * Get all users
     * GET /api/users
     */
    async getAllUsers() {
        try {
            const response = await api.get(BASE_URL);
            return response.data.data;
        } catch (error) {
            logError('UserService.getAllUsers', error);
            throw error;
        }
    },

    /**
     * Get current user (me)
     * GET /api/users/me
     */
    async getCurrentUser() {
        try {
            const response = await api.get(`${BASE_URL}/me`);
            return response.data.data || response.data;
        } catch (error) {
            logError('UserService.getCurrentUser', error);
            throw error;
        }
    },

    /**
     * Search and filter users (Paginated)
     * POST /api/users/search
     */
    async searchUsers(payload = { page: 0, size: 10 }) {
        try {
            const response = await api.post(`${BASE_URL}/search`, payload);
            return response.data.data;
        } catch (error) {
            logError('UserService.searchUsers', error);
            throw error;
        }
    },

    /**
     * Get user by ID
     * GET /api/users/{id}
     */
    async getUserById(userId) {
        try {
            const response = await api.get(`${BASE_URL}/${userId}`);
            return response.data.data;
        } catch (error) {
            logError('UserService.getUserById', error);
            throw error;
        }
    },

    /**
     * Create new user
     * POST /api/users
     * @param {object} userData - { name, email, password, role, phoneNumber }
     */
    async createUser(userData) {
        try {
            const response = await api.post(BASE_URL, userData);
            return response.data.data;
        } catch (error) {
            logError('UserService.createUser', error);
            throw error;
        }
    },

    /**
     * Update user
     * PUT /api/users/{id}
     * @param {number} userId - User ID
     * @param {object} userData - { name, role }
     */
    async updateUser(userId, userData) {
        try {
            const response = await api.put(`${BASE_URL}/${userId}`, userData);
            return response.data.data;
        } catch (error) {
            logError('UserService.updateUser', error);
            throw error;
        }
    },

    /**
     * Update user status
     * PATCH /api/users/{id}/status?status=INACTIVE
     * @param {number} userId - User ID
     * @param {string} status - New status (e.g., 'ACTIVE', 'INACTIVE')
     */
    async updateUserStatus(userId, status) {
        try {
            const response = await api.patch(
                `${BASE_URL}/${userId}/status?status=${status}`
            );
            return response.data.data;
        } catch (error) {
            logError('UserService.updateUserStatus', error);
            throw error;
        }
    },

    /**
     * Delete user
     * DELETE /api/users/{id}
     */
    async deleteUser(userId) {
        try {
            const response = await api.delete(`${BASE_URL}/${userId}`);
            return response.data.data;
        } catch (error) {
            logError('UserService.deleteUser', error);
            throw error;
        }
    },

    /**
     * Reset user password (Admin function)
     * Uses the auth/forgetPassword endpoint
     * @param {string} email - User's email
     * @param {string} newPassword - New password to set
     */
    async resetPassword(email, newPassword) {
        try {
            // API expects application/x-www-form-urlencoded, NOT JSON
            const params = new URLSearchParams();
            params.append('email', email);
            params.append('password', newPassword);

            const response = await api.post(
                `auth/forgetPassword`,
                params,
                { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
            );
            return response.data.data;
        } catch (error) {
            logError('UserService.resetPassword', error);
            throw error;
        }
    }
};

export default userService;
