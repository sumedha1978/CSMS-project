// Charger state configuration with colors and labels
const stateConfigBase = {
    offline: {
        label: 'Offline',
        backgroundColor: '#fee2e2',
        color: '#991b1b',
        description: 'Charger disconnected',
    },
    available: {
        label: 'Available',
        backgroundColor: '#dbeafe',
        color: '#1e40af',
        description: 'Idle, cable unplugged',
    },
    charging: {
        label: 'Charging',
        backgroundColor: '#dcfce7',
        color: '#166534',
        description: 'Power flowing',
    },
    faulted: {
        label: 'Faulted',
        backgroundColor: '#fecaca',
        color: '#7f1d1d',
        description: 'Error state',
    },
    partially_faulted: {
        label: 'Partially Faulted',
        backgroundColor: '#fecaca',
        color: '#7f1d1d',
        description: 'Partially Faulted state',
    },
};

export const STATE_CONFIG = new Proxy(stateConfigBase, {
    get: (target, prop) => {
        if (typeof prop === 'string') {
            const key = prop.toLowerCase();
            return target[key];
        }
        return target[prop];
    }
});

import { CARD_STYLE } from '../../../config/constants';

// Common card styling re-exported for backwards compatibility
export const cardStyle = CARD_STYLE;
