import { useMemo } from 'react';

/**
 * Merges REST-fetched transactions with live WebSocket transaction updates.
 * Deduplicates by transactionId, preserving the newest version.
 *
 * @param {Array} transactions - Transactions from REST API
 * @param {Array} recentTransactions - Live transactions from WebSocket
 * @param {string|null} siteId - Optional siteId to filter WS transactions (used on SiteDetail)
 * @returns {Array} Deduplicated transaction list
 */
export function useLiveTransactions(transactions, recentTransactions, siteId = null) {
    return useMemo(() => {
        let filteredRecent = recentTransactions || [];

        // If siteId is provided, only include WS transactions for that site
        if (siteId && filteredRecent.length > 0) {
            filteredRecent = filteredRecent.filter(t => String(t.siteId) === String(siteId));
        }

        if (filteredRecent.length === 0) return transactions;

        const combined = [...filteredRecent, ...transactions];
        const unique = [];
        const seen = new Set();

        for (const txn of combined) {
            const key = txn.transactionId || txn.id;
            if (!seen.has(key)) {
                seen.add(key);
                unique.push(txn);
            }
        }
        return unique;
    }, [transactions, recentTransactions, siteId]);
}
