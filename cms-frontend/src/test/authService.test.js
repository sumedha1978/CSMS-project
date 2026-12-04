import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import axios from 'axios';
import authService, { decodeJwt, clearSession } from '../services/authService';
import { getStorageValue, clearSessionStorage } from '../utils/storage';

// Mock dependencies
vi.mock('axios');
vi.mock('../services/axiosConfig', () => ({
    default: {
        interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } }
    }
}));
vi.mock('../utils/storage', () => ({
    getStorageValue: vi.fn(),
    clearSessionStorage: vi.fn()
}));

// Mock window/local storage
const localStorageMock = (() => {
    let store = {};
    return {
        getItem: (key) => store[key] || null,
        setItem: (key, value) => { store[key] = value.toString(); },
        removeItem: (key) => { delete store[key]; },
        clear: () => { store = {}; }
    };
})();

const sessionStorageMock = (() => {
    let store = {};
    return {
        getItem: (key) => store[key] || null,
        setItem: (key, value) => { store[key] = value.toString(); },
        removeItem: (key) => { delete store[key]; },
        clear: () => { store = {}; }
    };
})();

Object.defineProperty(window, 'localStorage', { value: localStorageMock });
Object.defineProperty(window, 'sessionStorage', { value: sessionStorageMock });

// Valid mock token for testing (Header + Payload + Signature)
// Payload: {"exp": <future_date>, "userId": "user-123", "role": "SUPER_ADMIN", "email": "test@test.com"}
const createMockToken = (expOffset = 3600) => {
    const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const payload = btoa(JSON.stringify({ 
        exp: Math.floor(Date.now() / 1000) + expOffset,
        userId: "user-123",
        role: "SUPER_ADMIN",
        email: "test@test.com"
    }));
    return `${header}.${payload}.signature`;
};

describe('authService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        window.localStorage.clear();
        window.sessionStorage.clear();
    });

    describe('login', () => {
        it('should successfully log in and store JWT token in sessionStorage (rememberMe=false)', async () => {
            const mockToken = createMockToken();
            axios.post.mockResolvedValueOnce({
                data: { data: { JWT_token: mockToken } }
            });

            await authService.login('test@test.com', 'password', false);

            expect(axios.post).toHaveBeenCalledWith(
                expect.stringContaining('login'),
                { email: 'test@test.com', password: 'password' },
                expect.any(Object)
            );

            expect(window.sessionStorage.getItem('token')).toBe(mockToken);
            expect(window.sessionStorage.getItem('isLoggedIn')).toBe('true');
            expect(window.sessionStorage.getItem('Role')).toBe('SUPER_ADMIN');
            expect(window.sessionStorage.getItem('UserId')).toBe('user-123');
            expect(window.sessionStorage.getItem('Email')).toBe('test@test.com');
            expect(window.localStorage.getItem('token')).toBeNull();
        });

        it('should store JWT token in localStorage when rememberMe is true', async () => {
            const mockToken = createMockToken();
            axios.post.mockResolvedValueOnce({
                data: { data: { JWT_token: mockToken } }
            });

            await authService.login('test@test.com', 'password', true);

            expect(window.localStorage.getItem('token')).toBe(mockToken);
            expect(window.sessionStorage.getItem('token')).toBeNull();
        });

        it('should handle login failure', async () => {
            const error = new Error('Network Error');
            axios.post.mockRejectedValueOnce(error);

            await expect(authService.login('test@test.com', 'password')).rejects.toThrow('Network Error');
        });
    });

    describe('logout', () => {
        it('should call logout API and clear session', async () => {
            getStorageValue.mockReturnValueOnce('mock-token');
            axios.post.mockResolvedValueOnce({});

            await authService.logout();

            expect(axios.post).toHaveBeenCalledWith(
                expect.stringContaining('logout'),
                {},
                expect.objectContaining({
                    headers: expect.objectContaining({
                        Authorization: 'Bearer mock-token'
                    })
                })
            );
            expect(clearSessionStorage).toHaveBeenCalled();
        });

        it('should clear session even if API fails', async () => {
            getStorageValue.mockReturnValueOnce('mock-token');
            axios.post.mockRejectedValueOnce(new Error('API Error'));

            await authService.logout();

            expect(clearSessionStorage).toHaveBeenCalled();
        });
    });

    describe('isTokenExpired', () => {
        it('should return true if no token exists', () => {
            getStorageValue.mockReturnValueOnce(null);
            expect(authService.isTokenExpired()).toBe(true);
        });

        it('should return false for valid future token', () => {
            const validToken = createMockToken(3600); // Expires in 1 hour
            getStorageValue.mockReturnValueOnce(validToken);
            expect(authService.isTokenExpired()).toBe(false);
        });

        it('should return true for expired token', () => {
            const expiredToken = createMockToken(-3600); // Expired 1 hour ago
            getStorageValue.mockReturnValueOnce(expiredToken);
            expect(authService.isTokenExpired()).toBe(true);
        });
    });
    
    describe('decodeJwt', () => {
        it('should decode a valid JWT payload correctly', () => {
            const payload = { test: 'value', num: 123 };
            const header = btoa(JSON.stringify({ alg: "HS256" }));
            const payloadStr = btoa(JSON.stringify(payload));
            const token = `${header}.${payloadStr}.signature`;
            
            const decoded = decodeJwt(token);
            expect(decoded).toEqual(payload);
        });
        
        it('should return null for invalid token format', () => {
            expect(decodeJwt('invalid-token')).toBeNull();
        });
    });
});
