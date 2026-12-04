
/**
 * Calculate user statistics by role
 * @param {Array} users - List of users
 * @returns {Object} Statistics object
 */
export const calculateUserStats = (users) => ({
    total: users.length,
    admins: users.filter(u => u.role === 'SUPER_ADMIN' || u.role === 'COMPANY_ADMIN').length,
    managers: users.filter(u => u.role === 'MANAGER').length,
    engineers: users.filter(u => u.role === 'ENGINEER').length,
    support: users.filter(u => u.role === 'SUPPORT').length,
    customers: users.filter(u => u.role === 'CUSTOMER').length,
});

/**
 * Get user initials for avatar
 * @param {Object} user - User object
 * @returns {string} User initials (2 characters)
 */
export const getUserInitials = (user) => {
    return (user.name || user.username || '??').slice(0, 2).toUpperCase();
};

/**
 * Check if user status is active
 * @param {string} status - User status
 * @returns {boolean} True if active
 */
export const isUserActive = (status) => {
    return status === 'ACTIVE' || status === 'online';
};

/**
 * Get the opposite status for toggling
 * @param {string} currentStatus - Current user status
 * @returns {string} New status
 */
export const getToggledStatus = (currentStatus) => {
    return isUserActive(currentStatus) ? 'INACTIVE' : 'ACTIVE';
};
