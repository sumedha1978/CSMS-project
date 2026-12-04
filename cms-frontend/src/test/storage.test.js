import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { getStorageValue, clearSessionStorage } from '../utils/storage';

describe('storage utils', () => {
    beforeEach(() => {
        // Clear storages before each test
        localStorage.clear();
        sessionStorage.clear();
    });

    afterEach(() => {
        localStorage.clear();
        sessionStorage.clear();
    });

    describe('getStorageValue', () => {
        it('should return null when key does not exist in either storage', () => {
            expect(getStorageValue('testKey')).toBeNull();
        });

        it('should get value from localStorage if it exists', () => {
            localStorage.setItem('testKey', 'localValue');
            expect(getStorageValue('testKey')).toBe('localValue');
        });

        it('should get value from sessionStorage if localStorage is empty', () => {
            sessionStorage.setItem('testKey', 'sessionValue');
            expect(getStorageValue('testKey')).toBe('sessionValue');
        });

        it('should prioritize localStorage over sessionStorage', () => {
            localStorage.setItem('testKey', 'localValue');
            sessionStorage.setItem('testKey', 'sessionValue');
            expect(getStorageValue('testKey')).toBe('localValue');
        });
    });

    describe('clearSessionStorage', () => {
        it('should remove default session keys from both localStorage and sessionStorage', () => {
            localStorage.setItem('token', 'localToken');
            sessionStorage.setItem('token', 'sessionToken');
            localStorage.setItem('rememberMe', 'true');
            sessionStorage.setItem('rememberMe', 'true');
            localStorage.setItem('otherKey', 'preserveLocal');
            sessionStorage.setItem('otherKey', 'preserveSession');

            clearSessionStorage();

            expect(localStorage.getItem('token')).toBeNull();
            expect(sessionStorage.getItem('token')).toBeNull();
            expect(localStorage.getItem('rememberMe')).toBeNull();
            expect(sessionStorage.getItem('rememberMe')).toBeNull();
            
            // Should preserve keys not in the default list
            expect(localStorage.getItem('otherKey')).toBe('preserveLocal');
            expect(sessionStorage.getItem('otherKey')).toBe('preserveSession');
        });

        it('should remove only specified keys when keys array is passed', () => {
            localStorage.setItem('token', 'localToken');
            localStorage.setItem('rememberMe', 'true');

            clearSessionStorage(['token']);

            expect(localStorage.getItem('token')).toBeNull();
            expect(localStorage.getItem('rememberMe')).toBe('true');
        });

        it('should not throw if storage is already empty', () => {
            expect(() => clearSessionStorage()).not.toThrow();
        });
    });
});
