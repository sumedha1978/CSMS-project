/**
 * Customer feature utilities.
 * @module customerUtils
 */
import { formatIST } from '../../../utils/dateUtils';

export const formatDate = (ts) => formatIST(ts);

/**
 * Format a number as Indian Rupee currency.
 * @param {number} amount
 * @returns {string}
 */
export const formatCurrency = (amount) => {
    if (amount === null || amount === undefined || amount === 0) return '₹0';
    return `₹${amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
};

/**
 * Get initials from first and last name.
 * @param {string} first
 * @param {string} last
 * @returns {string}
 */
export const getInitials = (first, last) =>
    `${(first || '?')[0]}${(last || '?')[0]}`.toUpperCase();
