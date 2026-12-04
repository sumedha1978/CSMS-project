import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
    TIME_RANGES,
    getTimeRangeStart,
    STAT_CARDS,
    getStatusChipProps,
    tableHeaderStyle,
    CONNECTOR_STATUS_COLORS
} from '../components/features/dashboard/dashboardUtils';

describe('dashboardUtils', () => {
    describe('TIME_RANGES', () => {
        it('should have the expected range items', () => {
            expect(TIME_RANGES).toEqual([
                { key: 'today', label: 'Today' },
                { key: '7d', label: '1W' },
                { key: '30d', label: '1M' },
                { key: '365d', label: '1Y' },
                { key: 'all', label: 'All' },
            ]);
        });
    });

    describe('getTimeRangeStart', () => {
        beforeEach(() => {
            vi.useFakeTimers();
        });

        afterEach(() => {
            vi.useRealTimers();
        });

        it('should return IST midnight for today', () => {
            // Set system time to June 11, 2026 12:00:00 UTC (June 11, 2026 17:30 IST)
            const mockDate = new Date('2026-06-11T12:00:00Z');
            vi.setSystemTime(mockDate);

            const result = getTimeRangeStart('today');
            expect(result).toBeInstanceOf(Date);
            // It should be midnight of June 11, 2026 in IST (+05:30)
            expect(result.toISOString()).toBe(new Date('2026-06-11T00:00:00+05:30').toISOString());
        });

        it('should return cutoff date for 7d', () => {
            const mockDate = new Date('2026-06-11T12:00:00Z');
            vi.setSystemTime(mockDate);

            const result = getTimeRangeStart('7d');
            expect(result.getTime()).toBe(mockDate.getTime() - 7 * 86400000);
        });

        it('should return cutoff date for 30d', () => {
            const mockDate = new Date('2026-06-11T12:00:00Z');
            vi.setSystemTime(mockDate);

            const result = getTimeRangeStart('30d');
            expect(result.getTime()).toBe(mockDate.getTime() - 30 * 86400000);
        });

        it('should return cutoff date for 365d', () => {
            const mockDate = new Date('2026-06-11T12:00:00Z');
            vi.setSystemTime(mockDate);

            const result = getTimeRangeStart('365d');
            expect(result.getTime()).toBe(mockDate.getTime() - 365 * 86400000);
        });

        it('should return null for any other range key (like "all")', () => {
            expect(getTimeRangeStart('all')).toBeNull();
            expect(getTimeRangeStart('unknown')).toBeNull();
        });
    });

    describe('STAT_CARDS', () => {
        it('should contain correct card mapping config', () => {
            expect(STAT_CARDS).toHaveLength(4);
            const keys = STAT_CARDS.map(c => c.key);
            expect(keys).toEqual(['total', 'active', 'revenue', 'alerts']);
            
            // Check that all icons are mocked react components (or functions/objects)
            STAT_CARDS.forEach(card => {
                expect(card.Icon).toBeDefined();
            });
        });
    });

    describe('getStatusChipProps', () => {
        it('should return correct styling and labels for known states', () => {
            expect(getStatusChipProps('AVAILABLE')).toEqual({ label: 'Available', bg: '#dbeafe', color: '#1e40af' });
            expect(getStatusChipProps('CHARGING')).toEqual({ label: 'Charging', bg: '#dcfce7', color: '#166534' });
            expect(getStatusChipProps('PREPARING')).toEqual({ label: 'Preparing', bg: '#fef9c3', color: '#854d0e' });
            expect(getStatusChipProps('OFFLINE')).toEqual({ label: 'Offline', bg: '#fee2e2', color: '#991b1b' });
            expect(getStatusChipProps('FAULTED')).toEqual({ label: 'Faulted', bg: '#fee2e2', color: '#991b1b' });
            expect(getStatusChipProps('PARTIALLY_FAULTED')).toEqual({ label: 'Partially Faulted', bg: '#fecaca', color: '#7f1d1d' });
            expect(getStatusChipProps('FINISHING')).toEqual({ label: 'Finishing', bg: '#e0e7ff', color: '#3730a3' });
            expect(getStatusChipProps('RESERVED')).toEqual({ label: 'Reserved', bg: '#f3e8ff', color: '#6b21a8' });
        });

        it('should return fallback styling for unknown or falsy states', () => {
            expect(getStatusChipProps('UNKNOWN')).toEqual({ label: 'UNKNOWN', bg: '#f1f5f9', color: '#475569' });
            expect(getStatusChipProps(null)).toEqual({ label: '—', bg: '#f1f5f9', color: '#475569' });
            expect(getStatusChipProps(undefined)).toEqual({ label: '—', bg: '#f1f5f9', color: '#475569' });
        });
    });

    describe('CONNECTOR_STATUS_COLORS', () => {
        it('should map connector statuses to correct styles', () => {
            expect(CONNECTOR_STATUS_COLORS.Available).toEqual({ bg: '#dbeafe', color: '#1e40af' });
            expect(CONNECTOR_STATUS_COLORS.Charging).toEqual({ bg: '#dcfce7', color: '#166534' });
            expect(CONNECTOR_STATUS_COLORS.Faulted).toEqual({ bg: '#fee2e2', color: '#991b1b' });
        });
    });

    describe('tableHeaderStyle', () => {
        it('should have custom styling parameters', () => {
            expect(tableHeaderStyle).toHaveProperty('fontWeight', 700);
            expect(tableHeaderStyle).toHaveProperty('fontSize', 11);
            expect(tableHeaderStyle).toHaveProperty('backgroundColor', '#f8fafc');
        });
    });
});
