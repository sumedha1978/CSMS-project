import toast from 'react-hot-toast';

/**
 * Error types for categorization
 */
export const ErrorType = {
    NETWORK: 'NETWORK',
    UNAUTHORIZED: 'UNAUTHORIZED',
    FORBIDDEN: 'FORBIDDEN',
    NOT_FOUND: 'NOT_FOUND',
    VALIDATION: 'VALIDATION',
    SERVER: 'SERVER',
    UNKNOWN: 'UNKNOWN',
};

/**
 * Categorize error based on response status or error type
 */
export const getErrorType = (error) => {
    if (!error.response) {
        // Network error or request cancelled
        if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
            return ErrorType.NETWORK;
        }
        return ErrorType.UNKNOWN;
    }

    const status = error.response.status;

    if (status === 401) return ErrorType.UNAUTHORIZED;
    if (status === 403) return ErrorType.FORBIDDEN;
    if (status === 404) return ErrorType.NOT_FOUND;
    if (status >= 400 && status < 500) return ErrorType.VALIDATION;
    if (status >= 500) return ErrorType.SERVER;

    return ErrorType.UNKNOWN;
};

/**
 * Check if a message is a raw technical error string
 */
const isTechnicalError = (msg) => {
    if (!msg || typeof msg !== 'string') return true;
    const technicalKeywords = [
        'typeerror', 'syntaxerror', 'referenceerror', 'casterror', 
        'sequelize', 'sql', 'database', 'cannot read properties', 
        'undefined', 'null', 'traceback', 'axioserror', 'network error',
        'exception', 'internal server error'
    ];
    const lowerMsg = msg.toLowerCase();
    return technicalKeywords.some(keyword => lowerMsg.includes(keyword));
};

/**
 * Extract user-friendly error message from API error
 */
export const getErrorMessage = (error, fallbackMessage = 'Something went wrong. Please try again.') => {
    // Network errors
    if (!error.response) {
        if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
            return 'Network error. Please check your internet connection.';
        }
        return isTechnicalError(error.message) ? fallbackMessage : (error.message || fallbackMessage);
    }

    const { status, data } = error.response;

    // Try to get message from response data
    const rawServerMessage =
        data?.message ||
        data?.error ||
        data?.errors?.[0]?.message ||
        data?.errors?.[0] ||
        (typeof data === 'string' ? data : null);
        
    const serverMessage = isTechnicalError(rawServerMessage) ? null : rawServerMessage;

    // Return appropriate message based on status
    switch (status) {
        case 400:
            return serverMessage || 'Invalid request. Please check your input.';
        case 401:
            return 'Session expired. Please login again.';
        case 403:
            return serverMessage || 'You don\'t have permission to perform this action.';
        case 404:
            return serverMessage || 'Resource not found.';
        case 409:
            return serverMessage || 'This resource already exists.';
        case 422:
            return serverMessage || 'Validation failed. Please check your input.';
        case 500:
        case 502:
        case 503:
        case 504:
            return 'Something went wrong. Please try again later.';
        default:
            return serverMessage || fallbackMessage;
    }
};

/**
 * Handle API error with toast notification
 * @param {Error} error - The axios error object
 * @param {string} customMessage - Optional custom message prefix
 * @returns {string} The error message displayed
 */
export const handleApiError = (error, customMessage = null) => {
    const errorType = getErrorType(error);
    const message = getErrorMessage(error);

    const displayMessage = customMessage
        ? `${customMessage}: ${message}`
        : message;

    // Show different toast types based on error
    switch (errorType) {
        case ErrorType.NETWORK:
            toast.error(displayMessage, {
                icon: '🌐',
                duration: 5000
            });
            break;
        case ErrorType.UNAUTHORIZED:
            toast.error(displayMessage, {
                icon: '🔒',
                duration: 4000
            });
            break;
        case ErrorType.FORBIDDEN:
            toast.error(displayMessage, {
                icon: '⛔',
                duration: 4000
            });
            break;
        case ErrorType.SERVER:
            toast.error(displayMessage, {
                icon: '🔧',
                duration: 5000
            });
            break;
        default:
            toast.error(displayMessage);
    }

    return displayMessage;
};

/**
 * Check if error is an authentication error (401/403)
 */
export const isAuthError = (error) => {
    const errorType = getErrorType(error);
    return errorType === ErrorType.UNAUTHORIZED;
};

/**
 * Get a user-friendly error message tailored to a specific auth flow.
 * Prevents misleading generic messages (e.g. "Session expired" on wrong password).
 *
 * @param {Error} error - The caught error object
 * @param {'login'|'register'|'reset'} context - Which auth action is happening
 * @returns {string} A production-safe, user-friendly message
 */
export const getAuthError = (error, context = 'login') => {
    // No response at all — backend unreachable, CORS blocked, or network down.
    // Catch every no-response variant so users never see a blank or technical message.
    if (!error.response) {
        if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
            return 'The request took too long. Please try again.';
        }
        // ERR_NETWORK, ERR_FAILED (CORS/blocked), Network Error, or anything else
        // where we couldn't reach the server at all.
        return 'Unable to reach the server. Please check your connection and try again.';
    }

    const status = error.response?.status;
    const serverMessage = error.response?.data?.message || error.response?.data?.error;

    if (context === 'login') {
        switch (status) {
            case 400:
            case 401: return 'Incorrect email or password. Please try again.';
            case 403: return 'Your account has been suspended. Please contact support.';
            case 404: return 'No account found with this email address.';
            case 429: return 'Too many attempts. Please wait a moment and try again.';
            case 500:
            case 502:
            case 503: return 'Our servers are experiencing issues. Please try again in a few minutes.';
            default:  return serverMessage || 'Unable to sign in. Please try again.';
        }
    }

    if (context === 'register') {
        switch (status) {
            case 400: return serverMessage || 'Please check your details and try again.';
            case 409: return 'An account with this email already exists. Please sign in instead.';
            case 500:
            case 502:
            case 503: return 'Our servers are experiencing issues. Please try again in a few minutes.';
            default:  return serverMessage || 'Unable to create your account. Please try again.';
        }
    }

    if (context === 'reset') {
        switch (status) {
            case 400: return serverMessage || 'We couldn\'t verify your account. Please check the email and try again.';
            case 404: return 'No account found with this email address.';
            case 500:
            case 502:
            case 503: return 'Our servers are experiencing issues. Please try again later.';
            default:  return serverMessage || 'Unable to reset your password. Please try again.';
        }
    }

    return serverMessage || 'Something went wrong. Please try again.';
};

/**
 * Log error for debugging (only in development)
 */
export const logError = (context, error) => {
    if (import.meta.env.DEV) {
        console.error(`[${context}]`, {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data?.data,  // fixed: was data.data (crashed when data is null)
        });
    }
};

export default {
    ErrorType,
    getErrorType,
    getErrorMessage,
    handleApiError,
    getAuthError,
    isAuthError,
    logError,
};
