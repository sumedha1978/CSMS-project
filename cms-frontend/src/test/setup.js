import '@testing-library/jest-dom';

// Mock MUI icons globally to prevent EMFILE (too many open files) on Windows.
// @mui/icons-material exports 2000+ individual icon modules, which exhausts
// the OS file-descriptor limit when JSDOM tries to import them all.
vi.mock('@mui/icons-material', () => {
    const React = require('react');
    const stub = React.forwardRef((props, ref) =>
        React.createElement('svg', { ...props, ref, 'data-testid': 'mock-icon' })
    );
    return new Proxy({}, {
        get(_, name) {
            if (name === '__esModule') return true;
            if (name === 'default') return {};
            return stub;
        },
        has(_, name) {
            return true;
        },
        getOwnPropertyDescriptor(_, name) {
            return {
                enumerable: true,
                configurable: true,
                writable: true,
                value: name === '__esModule' ? true : (name === 'default' ? {} : stub)
            };
        }
    });
});
