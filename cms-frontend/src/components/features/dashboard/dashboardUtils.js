/**
 * Dashboard utility constants and helpers.
 * @module dashboardUtils
 */
import ChargerIcon from '@mui/icons-material/EvStation';
import OnlineIcon from '@mui/icons-material/Wifi';
import OfflineIcon from '@mui/icons-material/WifiOff';
import SessionIcon from '@mui/icons-material/BoltOutlined';
import FaultedIcon from '@mui/icons-material/Warning';
import RevenueIcon from '@mui/icons-material/AttachMoney';

// ─── Time Range Pill Config ──────────────────────────────────────────────────
export const TIME_RANGES = [
    { key: 'today', label: 'Today' },
    { key: '7d', label: '1W' },
    { key: '30d', label: '1M' },
    { key: '365d', label: '1Y' },
    { key: 'all', label: 'All' },
];

/**
 * Returns the cutoff Date for a given time-range key, or null for "all".
 * @param {string} range
 * @returns {Date|null}
 */
export const getTimeRangeStart = (range) => {
    const now = new Date();
    switch (range) {
        case 'today': {
            // IST midnight "today" — not the browser's local midnight
            const todayIST = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now);
            return new Date(`${todayIST}T00:00:00+05:30`);
        }
        case '7d': return new Date(now.getTime() - 7 * 86400000);
        case '30d': return new Date(now.getTime() - 30 * 86400000);
        case '365d': return new Date(now.getTime() - 365 * 86400000);
        default: return null;
    }
};

// ─── KPI Stat Card Config ────────────────────────────────────────────────────
export const STAT_CARDS = [
    { key: 'total', label: 'TOTAL CHARGERS', borderColor: '#eab308', iconBg: '#fefce8', iconColor: '#eab308', Icon: ChargerIcon },
    { key: 'active', label: 'ACTIVE SESSIONS', borderColor: '#22c55e', iconBg: '#f0fdf4', iconColor: '#22c55e', Icon: SessionIcon },
    { key: 'revenue', label: 'TOTAL REVENUE', borderColor: '#3b82f6', iconBg: '#eff6ff', iconColor: '#3b82f6', Icon: RevenueIcon },
    { key: 'alerts', label: 'ALERTS', borderColor: '#ef4444', iconBg: '#fef2f2', iconColor: '#ef4444', Icon: FaultedIcon },
];

// ─── Charger state → chip colours ────────────────────────────────────────────
export const getStatusChipProps = (state) => {
    if (!state) return { label: '—', bg: '#f1f5f9', color: '#475569' };
    const map = {
        available: { label: 'Available', bg: '#dbeafe', color: '#1e40af' },
        charging: { label: 'Charging', bg: '#dcfce7', color: '#166534' },
        preparing: { label: 'Preparing', bg: '#fef9c3', color: '#854d0e' },
        offline: { label: 'Offline', bg: '#fee2e2', color: '#991b1b' },
        faulted: { label: 'Faulted', bg: '#fee2e2', color: '#991b1b' },
        partially_faulted: { label: 'Partially Faulted', bg: '#fecaca', color: '#7f1d1d' },
        finishing: { label: 'Finishing', bg: '#e0e7ff', color: '#3730a3' },
        reserved: { label: 'Reserved', bg: '#f3e8ff', color: '#6b21a8' },
    };
    const key = state.toLowerCase();
    return map[key] || { label: state, bg: '#f1f5f9', color: '#475569' };
};

// ─── Shared table header style ────────────────────────────────────────────────
export const tableHeaderStyle = {
    fontWeight: 700, color: '#475569', textTransform: 'uppercase',
    fontSize: 11, letterSpacing: '0.05em', whiteSpace: 'nowrap',
    backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0',
};

// ─── Connector status colour map ──────────────────────────────────────────────
const colorsBase = {
    available: { bg: '#dbeafe', color: '#1e40af' },
    preparing: { bg: '#fef9c3', color: '#854d0e' },
    charging: { bg: '#dcfce7', color: '#166534' },
    suspendedev: { bg: '#fee2e2', color: '#991b1b' },
    suspendedevse: { bg: '#fee2e2', color: '#991b1b' },
    finishing: { bg: '#fef9c3', color: '#854d0e' },
    reserved: { bg: '#fee2e2', color: '#991b1b' },
    unavailable: { bg: '#fee2e2', color: '#991b1b' },
    faulted: { bg: '#fee2e2', color: '#991b1b' },
};

export const CONNECTOR_STATUS_COLORS = new Proxy(colorsBase, {
    get: (target, prop) => {
        if (typeof prop === 'string') {
            const key = prop.toLowerCase();
            return target[key] || target.available;
        }
        return target[prop];
    }
});
