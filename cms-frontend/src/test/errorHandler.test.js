import { describe, it, expect, vi } from 'vitest';
import { getErrorType, getErrorMessage, isAuthError, ErrorType } from '../utils/errorHandler';

// ─── getErrorType ────────────────────────────────────────────────

describe('getErrorType', () => {
    it('returns NETWORK for network errors', () => {
        expect(getErrorType({ code: 'ERR_NETWORK' })).toBe(ErrorType.NETWORK);
        expect(getErrorType({ message: 'Network Error' })).toBe(ErrorType.NETWORK);
    });

    it('returns UNKNOWN for errors without response or network code', () => {
        expect(getErrorType({ message: 'Something failed' })).toBe(ErrorType.UNKNOWN);
    });

    it('returns correct type for HTTP status codes', () => {
        expect(getErrorType({ response: { status: 401 } })).toBe(ErrorType.UNAUTHORIZED);
        expect(getErrorType({ response: { status: 403 } })).toBe(ErrorType.FORBIDDEN);
        expect(getErrorType({ response: { status: 404 } })).toBe(ErrorType.NOT_FOUND);
        expect(getErrorType({ response: { status: 400 } })).toBe(ErrorType.VALIDATION);
        expect(getErrorType({ response: { status: 422 } })).toBe(ErrorType.VALIDATION);
        expect(getErrorType({ response: { status: 500 } })).toBe(ErrorType.SERVER);
        expect(getErrorType({ response: { status: 503 } })).toBe(ErrorType.SERVER);
    });

    it('returns UNKNOWN for unrecognized status codes', () => {
        expect(getErrorType({ response: { status: 301 } })).toBe(ErrorType.UNKNOWN);
    });
});

// ─── getErrorMessage ─────────────────────────────────────────────

describe('getErrorMessage', () => {
    it('returns network error message', () => {
        const msg = getErrorMessage({ code: 'ERR_NETWORK' });
        expect(msg).toContain('Network error');
    });

    it('returns 401 message', () => {
        const msg = getErrorMessage({ response: { status: 401, data: {} } });
        expect(msg).toBe('Session expired. Please login again.');
    });

    it('returns 403 with server message if available', () => {
        const msg = getErrorMessage({
            response: { status: 403, data: { message: 'Custom forbidden' } }
        });
        expect(msg).toBe('Custom forbidden');
    });

    it('returns 403 default message if no server message', () => {
        const msg = getErrorMessage({ response: { status: 403, data: {} } });
        expect(msg).toContain("don't have permission");
    });

    it('returns server error message for 500', () => {
        const msg = getErrorMessage({ response: { status: 500, data: {} } });
        expect(msg).toContain('Something went wrong');
    });

    it('extracts message from nested errors array', () => {
        const msg = getErrorMessage({
            response: { status: 400, data: { errors: [{ message: 'Field invalid' }] } }
        });
        expect(msg).toBe('Field invalid');
    });

    it('extracts string data', () => {
        const msg = getErrorMessage({
            response: { status: 409, data: 'Email already exists' }
        });
        expect(msg).toBe('Email already exists');
    });

    it('uses fallback message when nothing else is available', () => {
        const msg = getErrorMessage({ message: 'raw error' }, 'Oops');
        expect(msg).toBe('raw error');
    });

    it('uses default fallback', () => {
        const msg = getErrorMessage({});
        expect(msg).toBe('Something went wrong. Please try again.');
    });
});

// ─── isAuthError ─────────────────────────────────────────────────

describe('isAuthError', () => {
    it('returns true for 401', () => {
        expect(isAuthError({ response: { status: 401 } })).toBe(true);
    });

    it('returns false for 403', () => {
        expect(isAuthError({ response: { status: 403 } })).toBe(false);
    });

    it('returns false for 500', () => {
        expect(isAuthError({ response: { status: 500 } })).toBe(false);
    });

    it('returns false for network error', () => {
        expect(isAuthError({ code: 'ERR_NETWORK' })).toBe(false);
    });
});
