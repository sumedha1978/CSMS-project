import axios from 'axios';
import config from '../config/api.config';
import { logError } from '../utils/errorHandler';
import { getStorageValue, clearSessionStorage as clearSession } from '../utils/storage';

// Sanitize base URL (remove trailing slash to prevent double slashes)
const BASE_URL = config.serverUrl.replace(/\/$/, '');
const AUTH_URL = `${BASE_URL}/auth/`;

/**
 * Native JWT payload decoder using standard browser base64 decoding.
 */
function decodeJwt(token) {
    if (!token) return null;
    try {
        const base64Url = token.split('.')[1];
        if (!base64Url) return null;
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
            window.atob(base64)
                .split('')
                .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
        );
        return JSON.parse(jsonPayload);
    } catch (e) {
        logError('decodeJwt', e);
        return null;
    }
}

const authService = {
    /**
     * Login user
     * POST /auth/login
     * @param {string} email - User email
     * @param {string} password - User password
     * @param {boolean} rememberMe - If true, persist session in localStorage
     */
    async login(email, password, rememberMe = false) {
        try {
            const response = await axios.post(
                AUTH_URL + 'login',
                { email, password },
                { 
                    headers: { 'Content-Type': 'application/json' },
                    withCredentials: true 
                }
            );

            // Choose storage based on rememberMe
            const storage = rememberMe ? localStorage : sessionStorage;

            // Extract access token from various possible response formats
            const token =
                response.data.data?.JWT_token ||
                response.data.data?.token ||
                response.data.data?.jwt ||
                response.data.data?.JWT ||
                response.data.data?.accessToken ||
                response.data.data?.access_token ||
                response.data.token ||
                response.data.accessToken;

            if (token) {
                const decoded = decodeJwt(token);

                const userId = decoded?.userId || decoded?.uid || decoded?.sub || null;
                const role = decoded?.role || decoded?.roles || decoded?.roleName || 'USER';
                const userEmail = decoded?.email || decoded?.sub || decoded?.preferred_username || email;
                const userName = decoded?.name || decoded?.username || decoded?.preferred_username || userEmail.split('@')[0];

                // Store session data (Refresh token is now in HttpOnly cookie)
                storage.setItem('token', token);
                storage.setItem('isLoggedIn', 'true');
                storage.setItem('Role', role);
                if (userId) storage.setItem('UserId', userId);
                storage.setItem('Email', userEmail);
                storage.setItem('UserName', userName);
                storage.setItem('rememberMe', rememberMe ? 'true' : 'false');
            } else if (response.data.data) {
                // Handle responses without JWT
                const user = response.data.data.user || response.data.data;
                const userId = user.userId || user.id || user.UserId || null;
                const role = user.role || user.Role || user.roles || 'USER';
                const userEmail = user.email || user.Email || email;
                const userName = user.name || user.username || userEmail.split('@')[0];

                storage.setItem('token', '');
                if (userId) storage.setItem('UserId', userId);
                storage.setItem('Role', role);
                storage.setItem('Email', userEmail);
                storage.setItem('UserName', userName);
                storage.setItem('isLoggedIn', 'true');
                storage.setItem('rememberMe', rememberMe ? 'true' : 'false');
            }

            return response;
        } catch (error) {
            logError('AuthService.login', error);
            throw error;
        }
    },

    /**
     * Register new user
     * POST /auth/register
     */
    async register(userData) {
        try {
            const response = await axios.post(
                AUTH_URL + 'register',
                userData,
                { 
                    headers: { 'Content-Type': 'application/json' },
                    withCredentials: true 
                }
            );
            return response;
        } catch (error) {
            logError('AuthService.register', error);
            throw error;
        }
    },

    /**
     * Reset password
     * POST /auth/forgetPassword
     */
    async forgetPassword(email, password) {
        try {
            // API expects application/x-www-form-urlencoded, NOT JSON
            const params = new URLSearchParams();
            params.append('email', email);
            params.append('password', password);

            const response = await axios.post(
                `${AUTH_URL}forgetPassword`,
                params,
                { 
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    withCredentials: true
                }
            );
            return response;
        } catch (error) {
            logError('AuthService.forgetPassword', error);
            throw error;
        }
    },

    /**
     * Logout user
     * POST /auth/logout
     */
    async logout() {
        const token = getStorageValue('token');

        try {
            if (token) {
                await axios.post(
                    `${AUTH_URL}logout`,
                    {},
                    {
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${token}`,
                        },
                        withCredentials: true,
                    }
                );
            }
        } catch (error) {
            // Log but don't throw - we always want to clear session
            logError('AuthService.logout', error);
        } finally {
            // Always clear session data
            clearSession();
        }
    },

    /**
     * Handle successful OAuth login
     * Extracts and stores tokens and user info from OAuth redirect
     * @param {Object} data - The data object containing tokens and user info
     */
    handleOAuthSuccess(data) {
        try {
            const { token, userId, email, name } = data;
            
            if (!token) return false;

            // Decode token to get role and other details if available
            const decoded = decodeJwt(token);
            const role = decoded?.role || decoded?.roles || decoded?.roleName || 'USER';
            const decodedUserId = decoded?.userId || decoded?.uid || decoded?.sub || userId;
            const decodedEmail = decoded?.email || decoded?.sub || email;
            const decodedName = decoded?.name || decoded?.username || name || (decodedEmail ? decodedEmail.split('@')[0] : 'User');

            const storage = localStorage;

            storage.setItem('token', token);
            storage.setItem('isLoggedIn', 'true');
            storage.setItem('Role', role);
            if (decodedUserId) storage.setItem('UserId', decodedUserId);
            if (decodedEmail) storage.setItem('Email', decodedEmail);
            if (decodedName) storage.setItem('UserName', decodedName);
            storage.setItem('rememberMe', 'true');

            return true;
        } catch (error) {
            logError('AuthService.handleOAuthSuccess', error);
            return false;
        }
    },

    /**
     * Check if user is logged in
     */
    isLoggedIn() {
        return getStorageValue('isLoggedIn') === 'true';
    },

    /**
     * Get current token
     */
    getToken() {
        return getStorageValue('token');
    },

    /**
     * Refresh the access token using the refresh token (sent via cookie)
     * @returns {Promise<string|null>} The new access token or null if failed
     */
    async refreshToken() {
        try {
            // We do NOT include the Authorization header because the expired access token
            // might cause the backend to return 401 even on the refresh endpoint.
            // The refresh token is sent automatically via HttpOnly cookies.
            const response = await axios.post(
                AUTH_URL + 'refresh-token',
                {},
                { 
                    headers: { 
                        'Content-Type': 'application/json'
                    },
                    withCredentials: true 
                }
            );

            const data = response.data?.data || response.data;
            const newToken = data?.token || data?.accessToken || data?.jwt || data?.JWT_token;

            if (newToken) {
                const rememberMe = getStorageValue('rememberMe') === 'true';
                const storage = rememberMe ? localStorage : sessionStorage;
                
                storage.setItem('token', newToken);
                return newToken;
            } else {
                console.warn('AuthService.refreshToken: No token found in response');
                return null;
            }
        } catch (error) {
            // Don't clear session here, let the interceptor handle it
            // This prevents duplicate redirects/state clears
            logError('AuthService.refreshToken error', error);
            return null;
        }
    },

    /**
     * Get current user role
     */
    getRole() {
        return getStorageValue('Role');
    },

    /**
     * Get current user ID
     */
    getUserId() {
        return getStorageValue('UserId');
    },

    /**
     * Get current user email
     */
    getEmail() {
        return getStorageValue('Email');
    },

    /**
     * Check if the JWT token is expired
     * @returns {boolean} true if token is expired or invalid, false otherwise
     */
    isTokenExpired() {
        const token = getStorageValue('token');
        if (!token) return true;

        const decoded = decodeJwt(token);
        if (!decoded?.exp) return true; // No expiry claim — treat as expired (fail-safe)

        // exp is in seconds, Date.now() is in milliseconds
        const expiryTime = decoded.exp * 1000;
        const currentTime = Date.now();

        // Add 10 second buffer to handle clock skew
        return currentTime >= (expiryTime - 10000);
    },

    /**
     * Check if user has a valid session with a non-expired access token.
     * @returns {boolean} true only if logged in AND access token is not expired
     */
    isTokenValid() {
        // A session is valid only if the user is logged in AND the access token is not expired.
        // The 401 interceptor handles refresh; this guards against knowingly sending expired JWTs.
        return authService.isLoggedIn() && !authService.isTokenExpired();
    },

    /**
     * Force logout - clears session without API call
     */
    forceLogout() {
        clearSession();
    }
};

export { decodeJwt, clearSession };
export default authService;
