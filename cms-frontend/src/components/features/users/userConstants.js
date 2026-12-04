// Role configuration with colors and icons
export const ROLE_CONFIG = {
    SUPER_ADMIN: {
        label: 'Super Admin',
        backgroundColor: '#ede9fe',
        color: '#6d28d9',
        showShieldIcon: true,
    },
    COMPANY_ADMIN: {
        label: 'Company Admin',
        backgroundColor: '#ede9fe',
        color: '#6d28d9',
        showShieldIcon: true,
    },
    MANAGER: {
        label: 'Manager',
        backgroundColor: '#dbeafe',
        color: '#1e40af',
        showShieldIcon: false,
    },
    SUPPORT: {
        label: 'Support',
        backgroundColor: '#fef9c3',
        color: '#854d0e',
        showShieldIcon: false,
    },
    ENGINEER: {
        label: 'Engineer',
        backgroundColor: '#dcfce7',
        color: '#166534',
        showShieldIcon: false,
    },
    CUSTOMER: {
        label: 'Customer',
        backgroundColor: '#f1f5f9',
        color: '#475569',
        showShieldIcon: false,
    },
};

// Status configuration with colors
export const STATUS_CONFIG = {
    ACTIVE: {
        backgroundColor: '#dcfce7',
        color: '#166534',
    },
    online: {
        backgroundColor: '#dcfce7',
        color: '#166534',
    },
    INACTIVE: {
        backgroundColor: '#fee2e2',
        color: '#991b1b',
    },
    offline: {
        backgroundColor: '#fee2e2',
        color: '#991b1b',
    },
};

import { CARD_STYLE } from '../../../config/constants';

// Common card styling re-exported for backwards compatibility
export const cardStyle = CARD_STYLE;

// Table header styling
export const tableHeaderStyle = {
    fontWeight: 700,
    color: '#475569',
    textTransform: 'uppercase',
    fontSize: 12,
};
