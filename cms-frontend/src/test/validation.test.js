import { describe, it, expect } from 'vitest';
import {
    sanitize,
    sanitizeFormData,
    validateEmail,
    validatePassword,
    validatePasswordMatch,
    validateName,
    validatePhone,
    validateChargerId,
    validateRequired,
    validateAll,
} from '../utils/validation';

// ─── sanitize ────────────────────────────────────────────────────

describe('sanitize', () => {
    it('trims whitespace', () => {
        expect(sanitize('  hello  ')).toBe('hello');
    });

    it('strips HTML tags', () => {
        expect(sanitize('<script>alert("xss")</script>Hello')).toBe('alert("xss")Hello');
        expect(sanitize('<b>bold</b>')).toBe('bold');
    });

    it('handles non-string input', () => {
        expect(sanitize(null)).toBe('');
        expect(sanitize(undefined)).toBe('');
        expect(sanitize(123)).toBe('');
    });

    it('handles empty string', () => {
        expect(sanitize('')).toBe('');
    });
});

describe('sanitizeFormData', () => {
    it('sanitizes all string values in an object', () => {
        const result = sanitizeFormData({
            name: '  John <b>Doe</b>  ',
            age: 25,
            email: '  john@test.com  ',
        });
        expect(result.name).toBe('John Doe');
        expect(result.age).toBe(25);
        expect(result.email).toBe('john@test.com');
    });
});

// ─── validateEmail ───────────────────────────────────────────────

describe('validateEmail', () => {
    it('returns null for valid emails', () => {
        expect(validateEmail('user@example.com')).toBeNull();
        expect(validateEmail('user.name@domain.co.in')).toBeNull();
        expect(validateEmail('user+tag@domain.com')).toBeNull();
    });

    it('returns error for empty email', () => {
        expect(validateEmail('')).toBe('Email is required');
        expect(validateEmail('   ')).toBe('Email is required');
        expect(validateEmail(null)).toBe('Email is required');
    });

    it('returns error for invalid format', () => {
        expect(validateEmail('notanemail')).toBe('Please enter a valid email address');
        expect(validateEmail('missing@')).toBe('Please enter a valid email address');
        expect(validateEmail('@nodomain.com')).toBe('Please enter a valid email address');
    });
});

// ─── validatePassword ────────────────────────────────────────────

describe('validatePassword', () => {
    it('returns null for a strong password', () => {
        expect(validatePassword('MyPass123')).toBeNull();
        expect(validatePassword('StrongP4ss')).toBeNull();
    });

    it('returns error for empty password', () => {
        expect(validatePassword('')).toBe('Password is required');
        expect(validatePassword(null)).toBe('Password is required');
    });

    it('returns error for short password', () => {
        expect(validatePassword('Ab1')).toBe('Password must be at least 8 characters');
    });

    it('returns error for missing uppercase', () => {
        expect(validatePassword('lowercase1')).toBe('Password must contain at least one uppercase letter');
    });

    it('returns error for missing number', () => {
        expect(validatePassword('NoNumbers')).toBe('Password must contain at least one number');
    });

    it('respects custom options', () => {
        // Disable uppercase requirement
        expect(validatePassword('lowercase1', { requireUppercase: false })).toBeNull();
        // Custom min length
        expect(validatePassword('Ab1234', { minLength: 6 })).toBeNull();
        expect(validatePassword('Ab1', { minLength: 6 })).toBe('Password must be at least 6 characters');
    });
});

// ─── validatePasswordMatch ───────────────────────────────────────

describe('validatePasswordMatch', () => {
    it('returns null when passwords match', () => {
        expect(validatePasswordMatch('pass123', 'pass123')).toBeNull();
    });

    it('returns error when confirm is empty', () => {
        expect(validatePasswordMatch('pass123', '')).toBe('Please confirm your password');
    });

    it('returns error when passwords do not match', () => {
        expect(validatePasswordMatch('pass123', 'pass456')).toBe('Passwords do not match');
    });
});

// ─── validateName ────────────────────────────────────────────────

describe('validateName', () => {
    it('returns null for valid names', () => {
        expect(validateName('John Doe')).toBeNull();
        expect(validateName('Al')).toBeNull();
    });

    it('returns error for empty name', () => {
        expect(validateName('')).toBe('Name is required');
    });

    it('returns error for too-short name', () => {
        expect(validateName('J')).toBe('Name must be at least 2 characters');
    });

    it('uses custom field label in error', () => {
        expect(validateName('', 'Full name')).toBe('Full name is required');
    });

    it('rejects names over 100 characters', () => {
        const longName = 'A'.repeat(101);
        expect(validateName(longName)).toBe('Name must be less than 100 characters');
    });
});

// ─── validatePhone ───────────────────────────────────────────────

describe('validatePhone', () => {
    it('returns null for valid phone numbers', () => {
        expect(validatePhone('1234567890')).toBeNull();
    });

    it('returns error for empty phone', () => {
        expect(validatePhone('')).toBe('Phone number is required');
    });

    it('returns error for invalid/too-short phone', () => {
        expect(validatePhone('123')).toBe('Phone number must be exactly 10 digits');
        expect(validatePhone('+91 98765 43210')).toBe('Phone number must be exactly 10 digits');
        expect(validatePhone('(555) 123-4567')).toBe('Phone number must be exactly 10 digits');
    });
});

// ─── validateChargerId ───────────────────────────────────────────

describe('validateChargerId', () => {
    it('returns null for valid IDs', () => {
        expect(validateChargerId('CHARGER_001')).toBeNull();
        expect(validateChargerId('abc-123')).toBeNull();
        expect(validateChargerId('ABC')).toBeNull();
    });

    it('returns error for empty ID', () => {
        expect(validateChargerId('')).toBe('Charger ID is required');
    });

    it('returns error for invalid characters', () => {
        expect(validateChargerId('has spaces')).not.toBeNull();
        expect(validateChargerId('special!@#')).not.toBeNull();
    });

    it('returns error for too-short ID', () => {
        expect(validateChargerId('AB')).not.toBeNull();
    });
});

// ─── validateRequired ────────────────────────────────────────────

describe('validateRequired', () => {
    it('returns null for non-empty value', () => {
        expect(validateRequired('hello')).toBeNull();
    });

    it('returns error for empty value', () => {
        expect(validateRequired('')).toBe('This field is required');
        expect(validateRequired('   ')).toBe('This field is required');
    });

    it('uses custom label', () => {
        expect(validateRequired('', 'Vendor')).toBe('Vendor is required');
    });
});

// ─── validateAll ─────────────────────────────────────────────────

describe('validateAll', () => {
    it('returns isValid true when no errors', () => {
        const result = validateAll([
            ['email', null],
            ['password', null],
        ]);
        expect(result.isValid).toBe(true);
        expect(result.errors).toEqual({});
    });

    it('collects all errors', () => {
        const result = validateAll([
            ['email', 'Email is required'],
            ['password', 'Password is required'],
            ['name', null], // no error
        ]);
        expect(result.isValid).toBe(false);
        expect(result.errors.email).toBe('Email is required');
        expect(result.errors.password).toBe('Password is required');
        expect(result.errors.name).toBeUndefined();
    });
});
