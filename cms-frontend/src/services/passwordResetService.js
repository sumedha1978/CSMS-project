/**
 * Password Reset Request Service
 * Uses localStorage for request/approval workflow
 * Uses real API for actual password reset
 */

import axios from 'axios';
import config from '../config/api.config';

const STORAGE_KEY = 'password_reset_requests';
const URL = config.serverUrl + 'auth/';

/**
 * Generate a unique ID
 */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Get all requests from localStorage
 */
function getAllRequests() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch {
        return [];
    }
}

/**
 * Save requests to localStorage
 */
function saveRequests(requests) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
}

const passwordResetService = {
    /**
     * Create a new password reset request (User action)
     * @param {string} email - User's email
     * @returns {object} The created request
     */
    createRequest(email) {
        const requests = getAllRequests();

        // Check if there's already a pending request for this email
        const existingRequest = requests.find(
            r => r.email.toLowerCase() === email.toLowerCase() && r.status === 'PENDING'
        );

        if (existingRequest) {
            throw new Error('A password reset request is already pending for this email');
        }

        // Rate-limit: 5-minute cooldown between any requests for the same email
        const COOLDOWN_MS = 5 * 60 * 1000;
        const recentRequest = requests
            .filter(r => r.email.toLowerCase() === email.toLowerCase())
            .sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt))[0];

        if (recentRequest) {
            const elapsed = Date.now() - new Date(recentRequest.requestedAt).getTime();
            if (elapsed < COOLDOWN_MS) {
                const remaining = Math.ceil((COOLDOWN_MS - elapsed) / 60000);
                throw new Error(`Please wait ${remaining} minute(s) before submitting another request`);
            }
        }

        const newRequest = {
            id: generateId(),
            email: email.toLowerCase(),
            requestedAt: new Date().toISOString(),
            status: 'PENDING', // PENDING, APPROVED, REJECTED, COMPLETED
        };

        requests.push(newRequest);
        saveRequests(requests);
        return newRequest;
    },

    /**
     * Get all pending requests (Admin action)
     * @returns {array} List of pending requests
     */
    getPendingRequests() {
        return getAllRequests().filter(r => r.status === 'PENDING');
    },

    /**
     * Get count of pending requests
     * @returns {number} Count of pending requests
     */
    getPendingCount() {
        return this.getPendingRequests().length;
    },

    /**
     * Approve a request (Admin action)
     * @param {string} requestId - Request ID to approve
     * @param {string} approverEmail - Admin's email
     */
    approveRequest(requestId, approverEmail) {
        const requests = getAllRequests();
        const request = requests.find(r => r.id === requestId);

        if (!request) {
            throw new Error('Request not found');
        }

        request.status = 'APPROVED';
        request.approvedBy = approverEmail;
        request.approvedAt = new Date().toISOString();

        saveRequests(requests);
        return request;
    },

    /**
     * Reject a request (Admin action)
     * @param {string} requestId - Request ID to reject
     */
    rejectRequest(requestId) {
        const requests = getAllRequests();
        const request = requests.find(r => r.id === requestId);

        if (!request) {
            throw new Error('Request not found');
        }

        request.status = 'REJECTED';
        request.rejectedAt = new Date().toISOString();

        saveRequests(requests);
        return request;
    },

    /**
     * Check if a user has an approved request
     * @param {string} email - User's email
     * @returns {object|null} The approved request or null
     */
    getApprovedRequest(email) {
        return getAllRequests().find(
            r => r.email.toLowerCase() === email.toLowerCase() && r.status === 'APPROVED'
        ) || null;
    },

    /**
     * Complete the password reset using real API
     * @param {string} email - User's email
     * @param {string} newPassword - New password
     */
    async completeReset(email, newPassword) {
        // Call the real API — must use x-www-form-urlencoded (not JSON)
        const params = new URLSearchParams();
        params.append('email', email);
        params.append('password', newPassword);

        await axios.post(
            `${URL}forgetPassword`,
            params,
            { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
        );

        // Mark request as completed in localStorage
        const requests = getAllRequests();
        const request = requests.find(
            r => r.email.toLowerCase() === email.toLowerCase() && r.status === 'APPROVED'
        );

        if (request) {
            request.status = 'COMPLETED';
            request.completedAt = new Date().toISOString();
            saveRequests(requests);
        }
    },

    /**
     * Clear all requests (for testing)
     */
    clearAllRequests() {
        localStorage.removeItem(STORAGE_KEY);
    }
};

export default passwordResetService;
