/**
 * Local storage utility functions.
 * Centralizes access to localStorage/sessionStorage to handle fallback states safely.
 */

/**
 * Get storage value from localStorage first (for remember me), then sessionStorage
 * @param {string} key - The key of the item to retrieve.
 * @returns {string|null} The raw string value or null if not found.
 */
export const getStorageValue = (key) => {
    return localStorage.getItem(key) || sessionStorage.getItem(key);
};

/**
 * Clear all session data from both localStorage and sessionStorage
 * @param {string[]} keys - Optional array of specific keys to remove. Defaults to common session keys.
 */
export const clearSessionStorage = (keys = ['token', 'refreshToken', 'UserId', 'Role', 'Email', 'UserName', 'isLoggedIn', 'rememberMe']) => {
    keys.forEach(key => {
        sessionStorage.removeItem(key);
        localStorage.removeItem(key);
    });
};

