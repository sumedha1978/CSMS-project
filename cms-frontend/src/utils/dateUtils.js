/**
 * Date and time formatting utilities
 * Provides consistent formatting across the application, interpreting naive timestamps as UTC by default.
 */

/**
 * Detects the user's timezone automatically.
 * @returns {string} The timezone string (e.g., "Asia/Kolkata")
 */
export const getUserTimezone = () => {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
};

/**
 * Parses a potentially naive timestamp string and coerces it to UTC (Z)
 * if it lacks timezone information.
 * @param {string|number|Date} dateString - The raw timestamp from the API or user
 * @returns {Date|null} A JavaScript Date object, or null if invalid
 */
export const parseIST = (dateString) => {
    if (!dateString) return null;
    let dtStr = dateString;
    // If string lacks 'Z' or a timezone offset like +05:30, treat as UTC (Z)
    // Most backends (especially OCPP) send naive timestamps representing UTC.
    if (typeof dtStr === 'string' && !dtStr.endsWith('Z') && !dtStr.match(/[+-]\d{2}:\d{2}$/)) {
        dtStr = dtStr.trim().replace(' ', 'T') + 'Z';
    }
    const date = new Date(dtStr);
    return isNaN(date.getTime()) ? null : date;
};

/**
 * Formats a date string to the user's local timezone.
 * @param {string|number|Date} dateString - The date to format
 * @param {Object} options - Intl.DateTimeFormat options
 * @returns {string} The formatted date string
 */
export const formatToLocal = (dateString, options = {}) => {
    if (!dateString) return '—';
    const date = parseIST(dateString) || new Date(dateString);
    if (isNaN(date.getTime())) return dateString;

    const defaultOptions = {
        day: 'numeric',
        month: 'short',
        ...options
    };

    // Passing undefined as the first argument uses the browser's default locale
    return new Intl.DateTimeFormat(undefined, defaultOptions).format(date);
};

let istDateFormatter = null;
let istTimeFormatter = null;

/**
 * Formats a date string to a localized Indian Standard Time (IST) string.
 * Output format: YYYY-MM-DD HH:mm:ss
 * @param {string|number|Date} dateString - The date to format
 * @returns {string} The formatted date string, or the original string if invalid
 */
export const formatIST = (dateString) => {
    if (!dateString) return '—';
    const date = parseIST(dateString) || new Date(dateString);
    if (isNaN(date.getTime())) return dateString;

    if (!istDateFormatter) {
        istDateFormatter = new Intl.DateTimeFormat('en-GB', {
            timeZone: 'Asia/Kolkata',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        });
    }

    // Use en-GB combined with manual replacement to ensure exactly YYYY-MM-DD HH:mm:ss
    // Because en-GB formats as DD/MM/YYYY, HH:mm:ss
    const parts = istDateFormatter.formatToParts(date);
    const p = {};
    parts.forEach(({ type, value }) => { p[type] = value; });
    
    return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}:${p.second}`;
};

/**
 * Formats a date string to a localized Indian Standard Time (IST) time-only string.
 * Output format: HH:mm:ss
 * @param {string|number|Date} dateString - The date to format
 * @returns {string} The formatted time string, or the original string if invalid
 */
export const formatTimeOnlyIST = (dateString) => {
    if (!dateString) return '—';

    // If it's already just a time string like "HH:mm:ss", return it.
    if (typeof dateString === 'string' && /^\d{2}:\d{2}:\d{2}$/.test(dateString.trim())) {
        return dateString.trim();
    }

    const date = parseIST(dateString) || new Date(dateString);
    if (isNaN(date.getTime())) return dateString;

    if (!istTimeFormatter) {
        istTimeFormatter = new Intl.DateTimeFormat('en-GB', {
            timeZone: 'Asia/Kolkata',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        });
    }

    const parts = istTimeFormatter.formatToParts(date);
    const p = {};
    parts.forEach(({ type, value }) => { p[type] = value; });
    
    return `${p.hour}:${p.minute}:${p.second}`;
};
