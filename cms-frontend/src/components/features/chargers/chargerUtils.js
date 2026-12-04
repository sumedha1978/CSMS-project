import { formatIST as formatTimestamp } from '../../../utils/dateUtils';

export { formatTimestamp };

/**
 * Filter chargers based on search query
 * @param {Array} chargers - List of chargers
 * @param {string} searchQuery - Search query string
 * @returns {Array} Filtered chargers
 */
export const filterChargers = (chargers, searchQuery) => {
    return chargers.filter(charger =>
        (charger.chargerId || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (charger.vendor || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (charger.model || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (charger.location || charger.address || '').toLowerCase().includes(searchQuery.toLowerCase())
    );
};

/**
 * Calculate charger statistics by state
 * @param {Array} chargers - List of chargers
 * @returns {Object} Statistics object
 */
export const calculateChargerStats = (chargers) => {
    const total = chargers.length;
    const offline = chargers.filter(c => (c.connectionStatus ?? c.state) === 'OFFLINE').length;
    const online = total - offline;
    const active = chargers.filter(c => c.state === 'CHARGING' || c.state === 'PREPARING').length;
    const faulted = chargers.filter(c => c.state === 'FAULTED').length;

    return { total, online, offline, active, faulted };
};
const colorsBase = {
    available: { bg: '#dbeafe', color: '#1e40af', border: '#93c5fd' },
    preparing: { bg: '#fef9c3', color: '#854d0e', border: '#fde047' },
    charging: { bg: '#dcfce7', color: '#166534', border: '#86efac' },
    suspendedev: { bg: '#fee2e2', color: '#991b1b', border: '#fca5a5' },
    suspendedevse: { bg: '#fee2e2', color: '#991b1b', border: '#fca5a5' },
    finishing: { bg: '#fef9c3', color: '#854d0e', border: '#fde047' },
    reserved: { bg: '#fee2e2', color: '#991b1b', border: '#fca5a5' },
    unavailable: { bg: '#fee2e2', color: '#991b1b', border: '#fca5a5' },
    faulted: { bg: '#fee2e2', color: '#991b1b', border: '#fca5a5' },
};

export const connectorStatusColors = new Proxy(colorsBase, {
    get: (target, prop) => {
        if (typeof prop === 'string') {
            const key = prop.toLowerCase();
            return target[key] || target.available;
        }
        return target[prop];
    }
});
