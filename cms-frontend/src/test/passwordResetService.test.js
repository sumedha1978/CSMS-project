import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import axios from 'axios';
import passwordResetService from '../services/passwordResetService';

// Mock axios
vi.mock('axios');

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

describe('PasswordResetService', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        passwordResetService.clearAllRequests();
    });

    afterEach(() => {
        passwordResetService.clearAllRequests();
    });

    describe('createRequest', () => {
        it('should create a pending request and save it to localStorage', () => {
            const email = 'user@example.com';
            const request = passwordResetService.createRequest(email);

            expect(request.id).toBeDefined();
            expect(request.email).toBe(email);
            expect(request.status).toBe('PENDING');
            expect(request.requestedAt).toBeDefined();

            // Verify stored data
            const pending = passwordResetService.getPendingRequests();
            expect(pending).toHaveLength(1);
            expect(pending[0].email).toBe(email);
        });

        it('should throw an error if a pending request already exists for the email (case-insensitive)', () => {
            const email = 'USER@example.com';
            passwordResetService.createRequest(email);

            expect(() => {
                passwordResetService.createRequest('user@example.com');
            }).toThrow('A password reset request is already pending for this email');
        });

        it('should handle invalid JSON in localStorage gracefully', () => {
            window.localStorage.setItem('password_reset_requests', 'invalid-json');
            
            // Should not crash and should succeed in creating new request
            const request = passwordResetService.createRequest('test@example.com');
            expect(request.email).toBe('test@example.com');
        });
    });

    describe('getPendingRequests and getPendingCount', () => {
        it('should filter only PENDING requests', () => {
            passwordResetService.createRequest('user1@example.com');
            passwordResetService.createRequest('user2@example.com');
            
            const req3 = passwordResetService.createRequest('user3@example.com');
            passwordResetService.rejectRequest(req3.id);

            const pending = passwordResetService.getPendingRequests();
            expect(pending).toHaveLength(2);
            expect(passwordResetService.getPendingCount()).toBe(2);
            expect(pending.map(r => r.email)).toEqual(['user1@example.com', 'user2@example.com']);
        });
    });

    describe('approveRequest', () => {
        it('should mark a pending request as APPROVED and record approver details', () => {
            const req = passwordResetService.createRequest('user@example.com');
            const approved = passwordResetService.approveRequest(req.id, 'admin@example.com');

            expect(approved.status).toBe('APPROVED');
            expect(approved.approvedBy).toBe('admin@example.com');
            expect(approved.approvedAt).toBeDefined();

            // Verify it is no longer pending
            expect(passwordResetService.getPendingCount()).toBe(0);
            
            // Verify we can find it as approved request
            const approvedReq = passwordResetService.getApprovedRequest('user@example.com');
            expect(approvedReq).not.toBeNull();
            expect(approvedReq.id).toBe(req.id);
        });

        it('should throw an error if the request ID does not exist', () => {
            expect(() => {
                passwordResetService.approveRequest('non-existent-id', 'admin@example.com');
            }).toThrow('Request not found');
        });
    });

    describe('rejectRequest', () => {
        it('should mark a pending request as REJECTED', () => {
            const req = passwordResetService.createRequest('user@example.com');
            const rejected = passwordResetService.rejectRequest(req.id);

            expect(rejected.status).toBe('REJECTED');
            expect(rejected.rejectedAt).toBeDefined();

            // Verify it is no longer pending
            expect(passwordResetService.getPendingCount()).toBe(0);
            
            // Verify it is not approved
            expect(passwordResetService.getApprovedRequest('user@example.com')).toBeNull();
        });

        it('should throw an error if the request ID does not exist', () => {
            expect(() => {
                passwordResetService.rejectRequest('non-existent-id');
            }).toThrow('Request not found');
        });
    });

    describe('getApprovedRequest', () => {
        it('should return null if no approved request exists for the email', () => {
            passwordResetService.createRequest('user@example.com');
            expect(passwordResetService.getApprovedRequest('user@example.com')).toBeNull();
        });

        it('should return the approved request case-insensitively', () => {
            const req = passwordResetService.createRequest('User@Example.Com');
            passwordResetService.approveRequest(req.id, 'admin@example.com');

            const approved = passwordResetService.getApprovedRequest('USER@example.com');
            expect(approved).not.toBeNull();
            expect(approved.email).toBe('user@example.com');
        });
    });

    describe('completeReset', () => {
        it('should post to forgetPassword API and update request status to COMPLETED', async () => {
            axios.post.mockResolvedValueOnce({ data: { success: true } });

            const req = passwordResetService.createRequest('user@example.com');
            passwordResetService.approveRequest(req.id, 'admin@example.com');

            await passwordResetService.completeReset('user@example.com', 'newPassword123');

            // Verify Axios API call
            expect(axios.post).toHaveBeenCalledWith(
                expect.stringContaining('auth/forgetPassword'),
                expect.any(URLSearchParams),
                { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
            );

            // Verify URLSearchParams content
            const callArgs = axios.post.mock.calls[0];
            const urlParams = callArgs[1];
            expect(urlParams.get('email')).toBe('user@example.com');
            expect(urlParams.get('password')).toBe('newPassword123');

            // Verify request state changed to COMPLETED in localStorage
            const approved = passwordResetService.getApprovedRequest('user@example.com');
            expect(approved).toBeNull(); // No longer APPROVED

            const allReqs = JSON.parse(window.localStorage.getItem('password_reset_requests'));
            const finishedReq = allReqs.find(r => r.id === req.id);
            expect(finishedReq.status).toBe('COMPLETED');
            expect(finishedReq.completedAt).toBeDefined();
        });

        it('should propagate API errors and not mark request as COMPLETED if API fails', async () => {
            axios.post.mockRejectedValueOnce(new Error('Network Error'));

            const req = passwordResetService.createRequest('user@example.com');
            passwordResetService.approveRequest(req.id, 'admin@example.com');

            await expect(passwordResetService.completeReset('user@example.com', 'newPassword123'))
                .rejects.toThrow('Network Error');

            // Verify request status remains APPROVED
            const approved = passwordResetService.getApprovedRequest('user@example.com');
            expect(approved).not.toBeNull();
            expect(approved.status).toBe('APPROVED');
        });
    });
});
