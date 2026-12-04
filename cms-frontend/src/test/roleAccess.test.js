import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
    ROLE_HIERARCHY,
    getCurrentRole,
    getCurrentUserName,
    getCurrentEmail,
    hasRole,
    canManageUser,
    canDeleteUser,
    getAllowedRolesForCreation,
    getDeletePermissionError,
    canAccessRoute,
    getNavigationForRole,
} from '../utils/roleAccess';

// Mock both storages
const mockStorage = (localData = {}, sessionData = {}) => {
    vi.stubGlobal('localStorage', {
        getItem: vi.fn((key) => localData[key] || null),
        setItem: vi.fn(),
        removeItem: vi.fn(),
        clear: vi.fn(),
    });
    vi.stubGlobal('sessionStorage', {
        getItem: vi.fn((key) => sessionData[key] || null),
        setItem: vi.fn(),
        removeItem: vi.fn(),
        clear: vi.fn(),
    });
};

beforeEach(() => {
    vi.restoreAllMocks();
    mockStorage();
});

// ─── ROLE_HIERARCHY ──────────────────────────────────────────────

describe('ROLE_HIERARCHY', () => {
    it('has correct privilege levels', () => {
        expect(ROLE_HIERARCHY.SUPER_ADMIN).toBe(6);
        expect(ROLE_HIERARCHY.COMPANY_ADMIN).toBe(5);
        expect(ROLE_HIERARCHY.MANAGER).toBe(4);
        expect(ROLE_HIERARCHY.SUPPORT).toBe(3);
        expect(ROLE_HIERARCHY.ENGINEER).toBe(2);
        expect(ROLE_HIERARCHY.CUSTOMER).toBe(1);
    });

    it('SUPER_ADMIN > COMPANY_ADMIN > MANAGER', () => {
        expect(ROLE_HIERARCHY.SUPER_ADMIN).toBeGreaterThan(ROLE_HIERARCHY.COMPANY_ADMIN);
        expect(ROLE_HIERARCHY.COMPANY_ADMIN).toBeGreaterThan(ROLE_HIERARCHY.MANAGER);
    });
});

// ─── getCurrentRole ──────────────────────────────────────────────

describe('getCurrentRole', () => {
    it('returns role from localStorage first (Remember Me)', () => {
        mockStorage({ Role: 'SUPER_ADMIN' }, { Role: 'ENGINEER' });
        expect(getCurrentRole()).toBe('SUPER_ADMIN');
    });

    it('falls back to sessionStorage', () => {
        mockStorage({}, { Role: 'MANAGER' });
        expect(getCurrentRole()).toBe('MANAGER');
    });

    it('defaults to ENGINEER when no role stored', () => {
        mockStorage({}, {});
        expect(getCurrentRole()).toBe('ENGINEER');
    });
});

// ─── hasRole ─────────────────────────────────────────────────────

describe('hasRole', () => {
    it('SUPER_ADMIN has all roles', () => {
        mockStorage({ Role: 'SUPER_ADMIN' });
        expect(hasRole('SUPER_ADMIN')).toBe(true);
        expect(hasRole('COMPANY_ADMIN')).toBe(true);
        expect(hasRole('MANAGER')).toBe(true);
        expect(hasRole('CUSTOMER')).toBe(true);
    });

    it('COMPANY_ADMIN has MANAGER but not SUPER_ADMIN', () => {
        mockStorage({ Role: 'COMPANY_ADMIN' });
        expect(hasRole('SUPER_ADMIN')).toBe(false);
        expect(hasRole('COMPANY_ADMIN')).toBe(true);
        expect(hasRole('MANAGER')).toBe(true);
    });

    it('ENGINEER does not have MANAGER role', () => {
        mockStorage({ Role: 'ENGINEER' });
        expect(hasRole('MANAGER')).toBe(false);
        expect(hasRole('ENGINEER')).toBe(true);
    });
});

// ─── canManageUser / canDeleteUser ───────────────────────────────

describe('canManageUser', () => {
    it('SUPER_ADMIN can manage everyone else', () => {
        mockStorage({ Role: 'SUPER_ADMIN' });
        expect(canManageUser('COMPANY_ADMIN')).toBe(true);
        expect(canManageUser('MANAGER')).toBe(true);
        expect(canManageUser('CUSTOMER')).toBe(true);
    });

    it('SUPER_ADMIN cannot manage another SUPER_ADMIN', () => {
        mockStorage({ Role: 'SUPER_ADMIN' });
        expect(canManageUser('SUPER_ADMIN')).toBe(false);
    });

    it('MANAGER can manage SUPPORT but not COMPANY_ADMIN', () => {
        mockStorage({ Role: 'MANAGER' });
        expect(canManageUser('SUPPORT')).toBe(true);
        expect(canManageUser('ENGINEER')).toBe(true);
        expect(canManageUser('COMPANY_ADMIN')).toBe(false);
    });
});

// ─── getAllowedRolesForCreation ───────────────────────────────────

describe('getAllowedRolesForCreation', () => {
    it('SUPER_ADMIN can create all roles including self', () => {
        mockStorage({ Role: 'SUPER_ADMIN' });
        const roles = getAllowedRolesForCreation();
        expect(roles).toContain('SUPER_ADMIN');
        expect(roles).toContain('CUSTOMER');
        expect(roles.length).toBe(6);
    });

    it('COMPANY_ADMIN can create COMPANY_ADMIN and below', () => {
        mockStorage({ Role: 'COMPANY_ADMIN' });
        const roles = getAllowedRolesForCreation();
        expect(roles).not.toContain('SUPER_ADMIN');
        expect(roles).toContain('COMPANY_ADMIN');
        expect(roles).toContain('MANAGER');
        expect(roles.length).toBe(5);
    });

    it('CUSTOMER cannot create any roles', () => {
        mockStorage({ Role: 'CUSTOMER' });
        expect(getAllowedRolesForCreation()).toEqual([]);
    });
});

// ─── canAccessRoute ──────────────────────────────────────────────

describe('canAccessRoute', () => {
    it('SUPER_ADMIN can access billing, users and companies', () => {
        mockStorage({ Role: 'SUPER_ADMIN' });
        expect(canAccessRoute('/billing')).toBe(true);
        expect(canAccessRoute('/users')).toBe(true);
        expect(canAccessRoute('/companies')).toBe(true);
    });

    it('COMPANY_ADMIN can access billing but not users or companies', () => {
        mockStorage({ Role: 'COMPANY_ADMIN' });
        expect(canAccessRoute('/billing')).toBe(true);
        expect(canAccessRoute('/users')).toBe(false);
        expect(canAccessRoute('/companies')).toBe(false);
    });

    it('MANAGER cannot access billing, users or companies', () => {
        mockStorage({ Role: 'MANAGER' });
        expect(canAccessRoute('/billing')).toBe(false);
        expect(canAccessRoute('/users')).toBe(false);
        expect(canAccessRoute('/companies')).toBe(false);
    });
});

// ─── getNavigationForRole ────────────────────────────────────────

describe('getNavigationForRole', () => {
    const mockNav = [
        { segment: 'dashboard', label: 'Dashboard' },
        { segment: 'users', label: 'Users' },
        { segment: 'companies', label: 'Companies' },
        { segment: 'billing', label: 'Billing' },
    ];

    it('SUPER_ADMIN sees all tabs', () => {
        mockStorage({ Role: 'SUPER_ADMIN' });
        const result = getNavigationForRole(mockNav);
        expect(result).toHaveLength(4);
    });

    it('COMPANY_ADMIN sees billing but not users or companies', () => {
        mockStorage({ Role: 'COMPANY_ADMIN' });
        const result = getNavigationForRole(mockNav);
        expect(result.map(i => i.segment)).toContain('dashboard');
        expect(result.map(i => i.segment)).toContain('billing');
        expect(result.map(i => i.segment)).not.toContain('users');
        expect(result.map(i => i.segment)).not.toContain('companies');
    });

    it('ENGINEER sees only dashboard', () => {
        mockStorage({ Role: 'ENGINEER' });
        const result = getNavigationForRole(mockNav);
        expect(result.map(i => i.segment)).not.toContain('users');
        expect(result.map(i => i.segment)).not.toContain('companies');
        expect(result.map(i => i.segment)).not.toContain('billing');
        expect(result.map(i => i.segment)).toContain('dashboard');
    });
});
