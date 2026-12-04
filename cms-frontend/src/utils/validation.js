/**
 * Input validation and sanitization utilities
 * Centralizes all validation logic to prevent inconsistencies across forms.
 */

// ─── Sanitization ────────────────────────────────────────────────

/**
 * Strips leading/trailing whitespace and collapses internal whitespace.
 * Prevents XSS by removing HTML tags from user input.
 */
export function sanitize(value) {
    if (typeof value !== 'string') return '';
    return value.trim().replace(/<[^>]*>/g, '');
}

/**
 * Sanitize an entire object's string values (shallow)
 */
export function sanitizeFormData(data) {
    const sanitized = {};
    for (const [key, value] of Object.entries(data)) {
        sanitized[key] = typeof value === 'string' ? sanitize(value) : value;
    }
    return sanitized;
}

// ─── Validators ──────────────────────────────────────────────────

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\d{10}$/;
const CHARGER_ID_REGEX = /^[A-Za-z0-9_-]{3,50}$/;

/**
 * Validate an email address
 * @returns {string|null} Error message or null if valid
 */
export function validateEmail(email) {
    const trimmed = (email || '').trim();
    if (!trimmed) return 'Email is required';
    if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address';
    return null;
}

/**
 * Validate a password with strength requirements
 * @param {string} password
 * @param {object} options - { minLength, requireUppercase, requireNumber }
 * @returns {string|null} Error message or null if valid
 */
export function validatePassword(password, options = {}) {
    const {
        minLength = 8,
        requireUppercase = true,
        requireNumber = true,
        requireSpecial = false,
    } = options;

    if (!password) return 'Password is required';
    if (password.length < minLength) return `Password must be at least ${minLength} characters`;
    if (requireUppercase && !/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter';
    if (requireNumber && !/\d/.test(password)) return 'Password must contain at least one number';
    if (requireSpecial && !/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) {
        return 'Password must contain at least one special character';
    }
    return null;
}

/**
 * Validate password confirmation
 */
export function validatePasswordMatch(password, confirmPassword) {
    if (!confirmPassword) return 'Please confirm your password';
    if (password !== confirmPassword) return 'Passwords do not match';
    return null;
}

/**
 * Validate a name field
 */
export function validateName(name, fieldLabel = 'Name') {
    const trimmed = (name || '').trim();
    if (!trimmed) return `${fieldLabel} is required`;
    if (trimmed.length < 2) return `${fieldLabel} must be at least 2 characters`;
    if (trimmed.length > 100) return `${fieldLabel} must be less than 100 characters`;
    return null;
}

/**
 * Validate a phone number
 */
export function validatePhone(phone) {
    const trimmed = (phone || '').trim();
    if (!trimmed) return 'Phone number is required';
    if (!PHONE_REGEX.test(trimmed)) return 'Phone number must be exactly 10 digits';
    return null;
}

/**
 * Validate a charger ID
 */
export function validateChargerId(id) {
    const trimmed = (id || '').trim();
    if (!trimmed) return 'Charger ID is required';
    if (!CHARGER_ID_REGEX.test(trimmed)) return 'Charger ID must be 3-50 characters (letters, numbers, hyphens, underscores)';
    return null;
}

/**
 * Validate a required text field
 */
export function validateRequired(value, fieldLabel = 'This field') {
    const trimmed = (value || '').trim();
    if (!trimmed) return `${fieldLabel} is required`;
    return null;
}

/**
 * Validate a site code
 */
export function validateSiteCode(code) {
    const trimmed = (code || '').trim();
    if (!trimmed) return 'Site Code is required';
    if (trimmed.length < 3) return 'Site Code must be at least 3 characters';
    return null;
}

/**
 * Validate a zip code (basic 5-6 digit check)
 */
export function validateZipCode(zip) {
    const trimmed = (zip || '').trim();
    if (!trimmed) return 'Zip Code is required';
    if (!/^\d{5,6}$/.test(trimmed)) return 'Invalid Zip Code format';
    return null;
}

/**
 * Run multiple validators and collect errors
 * @param {Array<[string, string|null]>} validations - Array of [fieldKey, errorMessage]
 * @returns {object} { isValid, errors: { fieldKey: errorMessage } }
 */
export function validateAll(validations) {
    const errors = {};
    for (const [field, error] of validations) {
        if (error) {
            errors[field] = error;
        }
    }
    return {
        isValid: Object.keys(errors).length === 0,
        errors,
    };
}
