import axios from 'axios';
import config from '../config/api.config';
import { isAuthError, logError } from '../utils/errorHandler';
import authService from './authService';
import toast from 'react-hot-toast';

/**
 * Create a configured axios instance with interceptors
 */
const api = axios.create({
    baseURL: config.serverUrl,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
    timeout: 30000, // 30 second timeout
});

// Variables to handle multiple requests during token refresh
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });
    failedQueue = [];
};

/**
 * Request interceptor - Attach token to requests
 */
api.interceptors.request.use(
    (reqConfig) => {
        const token = authService.getToken();

        if (token) {
            reqConfig.headers.Authorization = `Bearer ${token}`;
        }

        const selectedSiteId = localStorage.getItem('selectedSiteId');
        
        // Do not attach X-Site-Id to global endpoints that are used to fetch sites or user data.
        // Otherwise, an invalid saved site ID will cause 403 errors and prevent the app from loading the correct site list.
        const isGlobalEndpoint = reqConfig.url && (
            reqConfig.url.includes('/api/v1/sites') ||
            reqConfig.url.includes('/api/users/me') ||
            reqConfig.url.includes('/api/companies')
        );

        if (reqConfig.headers['X-Site-Id'] === 'ALL') {
            delete reqConfig.headers['X-Site-Id'];
        } else if (selectedSiteId && selectedSiteId !== 'ALL' && !isGlobalEndpoint && !reqConfig.headers['X-Site-Id']) {
            reqConfig.headers['X-Site-Id'] = selectedSiteId;
        }

        return reqConfig;
    },
    (error) => {
        return Promise.reject(error);
    }
);

/**
 * Response interceptor - Handle global errors and token refresh
 */
api.interceptors.response.use(
    (response) => {
        return response;
    },
    async (error) => {
        const originalRequest = error.config;

        // Skip refresh logic for auth endpoints to prevent loops
        const isAuthEndpoint = originalRequest.url.includes('/auth/login') || 
                               originalRequest.url.includes('/auth/register') ||
                               originalRequest.url.includes('/auth/refresh-token');

        // Handle authentication errors - attempt token refresh
        if (isAuthError(error) && !originalRequest._retry && !isAuthEndpoint) {
            console.debug(`[Interceptor] Auth error detected for ${originalRequest.url}. Attempting refresh...`);

            if (isRefreshing) {
                console.debug('[Interceptor] Refresh already in progress, queuing request.');
                // If already refreshing, queue this request
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                })
                    .then((token) => {
                        originalRequest.headers.Authorization = `Bearer ${token}`;
                        return api(originalRequest);
                    })
                    .catch((err) => {
                        return Promise.reject(err);
                    });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                const newToken = await authService.refreshToken();
                
                if (newToken) {
                    console.debug('[Interceptor] Refresh successful. Retrying original request.');
                    isRefreshing = false;
                    processQueue(null, newToken);
                    
                    // Update header and retry original request
                    originalRequest.headers.Authorization = `Bearer ${newToken}`;
                    return api(originalRequest);
                } else {
                    console.error('[Interceptor] Refresh failed: No token returned from server.');
                    throw new Error('Refresh failed');
                }
            } catch (refreshError) {
                console.error('[Interceptor] Refresh critical failure:', refreshError);
                isRefreshing = false;
                processQueue(refreshError, null);
                
                // Set session expired flag for the login page
                sessionStorage.setItem('session_expired', 'true');

                // Clear session and notify user
                authService.forceLogout();
                
                // Redirect to login if not already there
                if (window.location.pathname !== '/') {
                    console.warn('[Interceptor] Redirecting to login due to session expiry.');
                    window.location.href = '/';
                }
                return Promise.reject(refreshError);
            }
        }

        // Handle 403 Forbidden specifically
        if (error.response?.status === 403) {
            toast.error('You do not have permission to perform this action.');
        }

        logError('API Error', error);

        // Always reject so component-level error handling can still run
        return Promise.reject(error);
    }
);

export default api;
