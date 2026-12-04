/**
 * Role-based access control utilities
 */

import { getStorageValue } from './storage';

// Role hierarchy (higher number = higher privilege)
export const ROLE_HIERARCHY = {
    CUSTOMER: 1,
    ENGINEER: 2,
    SUPPORT: 3,
    MANAGER: 4,
    COMPANY_ADMIN: 5,
    SUPER_ADMIN: 6,
};

/**
 * Get current user's role from session
 */
export const getCurrentRole = () => {
    return getStorageValue('Role') || 'ENGINEER';
};

/**
 * Get current user's name from session
 */
export const getCurrentUserName = () => {
    return getStorageValue('UserName') || getStorageValue('Email')?.split('@')[0] || 'User';
};

/**
 * Get current user's email from session
 */
export const getCurrentEmail = () => {
    return getStorageValue('Email') || '';
};

/**
 * Check if current user has at least the specified role level
 */
export const hasRole = (requiredRole) => {
    const currentRole = getCurrentRole();
    return (ROLE_HIERARCHY[currentRole] || 0) >= (ROLE_HIERARCHY[requiredRole] || 0);
};

/**
 * Check if current user can manage (delete/edit) a target user
 */
export const canManageUser = (targetUserRole) => {
    const currentRole = getCurrentRole();
    const currentLevel = ROLE_HIERARCHY[currentRole] || 0;
    const targetLevel = ROLE_HIERARCHY[targetUserRole] || 0;

    // Can only manage users with lower privilege level
    return currentLevel > targetLevel;
};

/**
 * Check if current user can delete a target user
 */
export const canDeleteUser = (targetUserRole) => {
    return canManageUser(targetUserRole);
};

/**
 * Get allowed roles for user creation based on current user's role
 * Users can generally create roles at their own level or below, 
 * starting from MANAGER level and above.
 */
export const getAllowedRolesForCreation = () => {
    const currentRole = getCurrentRole();
    const currentLevel = ROLE_HIERARCHY[currentRole] || 0;

    // Only MANAGER and above can create users
    if (currentLevel < ROLE_HIERARCHY.MANAGER) {
        return [];
    }

    // Return all roles that have a hierarchy level less than or equal to current user
    return Object.keys(ROLE_HIERARCHY).filter(role => 
        ROLE_HIERARCHY[role] <= currentLevel
    ).sort((a, b) => ROLE_HIERARCHY[b] - ROLE_HIERARCHY[a]); // Sort by privilege descending
};

/**
 * Get error message when user cannot delete another user
 */
export const getDeletePermissionError = (targetUserRole) => {
    const currentRole = getCurrentRole();
    const roleLabels = {
        SUPER_ADMIN: 'Super Administrator',
        COMPANY_ADMIN: 'Company Administrator',
        MANAGER: 'Manager',
        SUPPORT: 'Support',
        ENGINEER: 'Engineer',
        CUSTOMER: 'Customer',
    };

    const currentLabel = roleLabels[currentRole] || currentRole;
    const targetLabel = roleLabels[targetUserRole] || targetUserRole;

    if (currentRole === targetUserRole) {
        return `${currentLabel}s cannot delete other ${currentLabel}s`;
    }

    return `${currentLabel}s cannot delete ${targetLabel}s`;
};

/**
 * Navigation items filtered by role
 * - ADMIN-LEVEL: Dashboard, Chargers, Companies, Users, Billing, Revenue
 * - MANAGER-LEVEL: Dashboard, Chargers, Companies, Users
 * - Others: Dashboard, Chargers, Companies
 */
export const getNavigationForRole = (navigation) => {
    return navigation.filter(item => {
        // Users and Companies are super admin only
        if (item.segment === 'users' || item.segment === 'companies') {
            return hasRole('SUPER_ADMIN');
        }

        // Billing/Transactions and Revenue are admin only
        if (item.segment === 'billing' || item.segment === 'revenue') {
            return hasRole('COMPANY_ADMIN');
        }

        // All other pages accessible to all
        return true;
    });
};

/**
 * Check if current user can access a route
 */
export const canAccessRoute = (route) => {
    switch (route) {
        case '/billing':
        case '/revenue':
            return hasRole('COMPANY_ADMIN');
        case '/users':
        case '/companies':
            return hasRole('SUPER_ADMIN');
        default:
            return true;
    }
};

export default {
    ROLE_HIERARCHY,
    getCurrentRole,
    getCurrentUserName,
    getCurrentEmail,
    hasRole,
    canManageUser,
    canDeleteUser,
    getAllowedRolesForCreation,
    getDeletePermissionError,
    getNavigationForRole,
    canAccessRoute,
};
