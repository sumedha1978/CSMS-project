/**
 * Range Utility Helpers for Combining WebSocket Live Data with REST Historical Data.
 */

/**
 * Determines if the given range represents strictly a "Today / 1D" view.
 * @param {number|string|Object} range
 * @returns {boolean}
 */
export function isTodayRange(range) {
    if (range === null || range === undefined) return false;
    if (typeof range === 'object') return false;
    if (typeof range === 'number') return range === 0;
    const s = String(range).trim().toUpperCase();
    return s === '1D' || s === 'TODAY' || s === '0D' || s === '0';
}

/**
 * Checks if the given startDate and endDate correspond to Today.
 * @param {string} startDate
 * @param {string} endDate
 * @returns {boolean}
 */
export function isTodayDateRange(startDate, endDate) {
    if (!startDate && !endDate) return true;
    const today = new Date().toISOString().split('T')[0];
    if (startDate === today && endDate === today) return true;
    return false;
}

/**
 * Determines if WebSocket live state overlays (active charger statuses, connector availability,
 * live health scores, active alerts) should be applied to data.
 *
 * Only applies for Today/1D — WS values are instantaneous point-in-time readings,
 * not period aggregates. For 7D/15D/30D/custom ranges the REST API provides
 * correct date-filtered aggregates and must not be overwritten by stale WS snapshots.
 *
 * @param {number|string|Object} range
 * @returns {boolean}
 */
export function shouldApplyLiveWS(range) {
    return isTodayRange(range);
}

// Backward compatibility alias
export const isLiveView = isTodayRange;

/**
 * Returns a human-readable label for the range.
 * @param {number|string|Object} range
 * @returns {string}
 */
export function getRangeLabel(range) {
    if (!range && range !== 0) return '30 Days';
    if (typeof range === 'object') {
        if (range.startDate && range.endDate) return `${range.startDate} – ${range.endDate}`;
        if (range.days !== undefined) return range.days <= 1 ? 'Today' : `${range.days} Days`;
    }
    const s = String(range).trim().toUpperCase();
    if (s === '0' || s === '0D' || s === '1D' || s === 'TODAY') return 'Today';
    if (s === '7' || s === '7D') return '7 Days';
    if (s === '15' || s === '15D') return '15 Days';
    if (s === '30' || s === '30D') return '30 Days';
    return `${range}`;
}
