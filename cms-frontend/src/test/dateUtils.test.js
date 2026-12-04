import { describe, it, expect } from 'vitest';
import {
    getUserTimezone,
    parseIST,
    formatToLocal,
    formatIST,
    formatTimeOnlyIST
} from '../utils/dateUtils';

describe('dateUtils', () => {
    describe('getUserTimezone', () => {
        it('should return a valid timezone string', () => {
            const tz = getUserTimezone();
            expect(typeof tz).toBe('string');
            expect(tz.length).toBeGreaterThan(0);
        });
    });

    describe('parseIST', () => {
        it('should return null for null, undefined, or empty string', () => {
            expect(parseIST(null)).toBeNull();
            expect(parseIST(undefined)).toBeNull();
            expect(parseIST('')).toBeNull();
        });

        it('should parse ISO string with Z', () => {
            const date = parseIST('2026-01-15T10:30:00Z');
            expect(date).toBeInstanceOf(Date);
            expect(date.toISOString()).toBe('2026-01-15T10:30:00.000Z');
        });

        it('should parse ISO string with offset', () => {
            const date = parseIST('2026-01-15T10:30:00+05:30');
            expect(date).toBeInstanceOf(Date);
            expect(date.toISOString()).toBe('2026-01-15T05:00:00.000Z');
        });

        it('should parse naive date string by appending Z', () => {
            const date = parseIST('2026-01-15T10:30:00');
            expect(date).toBeInstanceOf(Date);
            expect(date.toISOString()).toBe('2026-01-15T10:30:00.000Z');
        });

        it('should parse naive date string with space separator', () => {
            const date = parseIST('2026-01-15 10:30:00');
            expect(date).toBeInstanceOf(Date);
            expect(date.toISOString()).toBe('2026-01-15T10:30:00.000Z');
        });

        it('should return null for invalid date strings', () => {
            expect(parseIST('not-a-date')).toBeNull();
        });

        it('should parse numeric timestamp', () => {
            const timestamp = 1767225600000; // 2026-01-01T00:00:00.000Z
            const date = parseIST(timestamp);
            expect(date).toBeInstanceOf(Date);
            expect(date.getTime()).toBe(timestamp);
        });

        it('should return a Date object representing the same time if input is a Date object', () => {
            const dateInput = new Date();
            const date = parseIST(dateInput);
            expect(date.getTime()).toBe(dateInput.getTime());
        });
    });

    describe('formatToLocal', () => {
        it('should return mdash for null/undefined', () => {
            expect(formatToLocal(null)).toBe('—');
            expect(formatToLocal(undefined)).toBe('—');
        });

        it('should return original string if date string is invalid', () => {
            expect(formatToLocal('invalid-date')).toBe('invalid-date');
        });

        it('should format valid date correctly', () => {
            const result = formatToLocal('2026-01-15T10:30:00Z');
            expect(result).toContain('Jan');
            expect(result).toContain('15');
        });
    });

    describe('formatIST', () => {
        it('should return mdash for null/undefined', () => {
            expect(formatIST(null)).toBe('—');
            expect(formatIST(undefined)).toBe('—');
        });

        it('should return original string if date is invalid', () => {
            expect(formatIST('invalid-date')).toBe('invalid-date');
        });

        it('should format UTC midnight to IST format (UTC + 5:30)', () => {
            const result = formatIST('2026-01-15T00:00:00Z');
            expect(result).toBe('2026-01-15 05:30:00');
        });

        it('should format other times correctly', () => {
            const result = formatIST('2026-01-15T10:30:00Z');
            expect(result).toBe('2026-01-15 16:00:00');
        });
    });

    describe('formatTimeOnlyIST', () => {
        it('should return mdash for null/undefined', () => {
            expect(formatTimeOnlyIST(null)).toBe('—');
            expect(formatTimeOnlyIST(undefined)).toBe('—');
        });

        it('should return time-only string directly if input is already formatted as HH:mm:ss', () => {
            expect(formatTimeOnlyIST('12:30:45')).toBe('12:30:45');
            expect(formatTimeOnlyIST('  18:45:00  ')).toBe('18:45:00');
        });

        it('should return original string if invalid', () => {
            expect(formatTimeOnlyIST('invalid-date')).toBe('invalid-date');
        });

        it('should format timestamp to IST time only', () => {
            const result = formatTimeOnlyIST('2026-01-15T10:30:00Z');
            expect(result).toBe('16:00:00');
        });
    });
});
