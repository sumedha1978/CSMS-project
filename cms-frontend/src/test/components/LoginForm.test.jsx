import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import LoginForm from '../../components/features/auth/LoginForm';
import authService from '../../services/authService';
import passwordResetService from '../../services/passwordResetService';
import toast from 'react-hot-toast';

vi.mock('../../services/authService');
vi.mock('../../services/passwordResetService');
vi.mock('react-hot-toast', () => {
    const mockToast = vi.fn();
    mockToast.error = vi.fn();
    mockToast.success = vi.fn();
    mockToast.info = vi.fn();
    return {
        default: mockToast,
        toast: mockToast
    };
});

const mockRefreshSites = vi.fn();
vi.mock('../../contexts/SiteContext', () => ({
    useSiteContext: () => ({
        refreshSites: mockRefreshSites
    })
}));

vi.mock('../../contexts/WebSocketContext', () => ({
    useGlobalWebSocket: () => ({
        reconnect: vi.fn(),
    })
}));

const renderWithRouter = (ui) => {
    return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe('LoginForm', () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it('should render the login form', () => {
        renderWithRouter(<LoginForm onSwitchToSignUp={vi.fn()} />);

        expect(screen.getByPlaceholderText('Enter your email')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Enter your password')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Sign In/i })).toBeInTheDocument();
        expect(screen.getByText(/Forgot Password\?/i)).toBeInTheDocument();
    });

    it('should display validation error for invalid email', async () => {
        renderWithRouter(<LoginForm onSwitchToSignUp={vi.fn()} />);

        fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
            target: { value: 'invalid-email' }
        });
        fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));

        await waitFor(() => {
            expect(toast.error).toHaveBeenCalledWith('Please enter a valid email address');
        });
    });

    it('should display validation error for missing password', async () => {
        renderWithRouter(<LoginForm onSwitchToSignUp={vi.fn()} />);

        fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
            target: { value: 'test@example.com' }
        });
        fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));

        await waitFor(() => {
            expect(toast.error).toHaveBeenCalledWith('Please enter your password');
        });
    });

    it('should call authService.login and redirect on success', async () => {
        authService.login.mockResolvedValueOnce({});
        passwordResetService.getApprovedRequest.mockReturnValueOnce(null);

        renderWithRouter(<LoginForm onSwitchToSignUp={vi.fn()} />);

        fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
            target: { value: 'test@example.com' }
        });
        fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
            target: { value: 'Password123!' }
        });

        fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));

        await waitFor(() => {
            expect(authService.login).toHaveBeenCalledWith('test@example.com', 'Password123!', false);
            expect(toast.success).toHaveBeenCalledWith('Login successful!');
        });
    });

    it('should switch to reset mode if there is an approved reset request', async () => {
        const error = new Error('Auth failed');
        error.response = { status: 401 };
        authService.login.mockRejectedValueOnce(error);
        
        // Mock that an approved request exists for this email
        passwordResetService.getApprovedRequest.mockReturnValueOnce({ email: 'test@example.com' });

        renderWithRouter(<LoginForm onSwitchToSignUp={vi.fn()} />);

        fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
            target: { value: 'test@example.com' }
        });
        fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
            target: { value: 'WrongPassword' }
        });

        fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));

        await waitFor(() => {
            // Should show the reset password form instead of throwing a login error
            expect(toast.success).toHaveBeenCalledWith('Your password reset request was approved! Please set a new password.');
            expect(screen.getAllByText('Reset Password').length).toBeGreaterThan(0);
            expect(screen.getByPlaceholderText('Enter new password')).toBeInTheDocument();
        });
    });

    it('should display auth error on login failure', async () => {
        const error = new Error('Auth failed');
        error.response = { status: 401 };
        authService.login.mockRejectedValueOnce(error);
        passwordResetService.getApprovedRequest.mockReturnValueOnce(null);

        renderWithRouter(<LoginForm onSwitchToSignUp={vi.fn()} />);

        fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
            target: { value: 'test@example.com' }
        });
        fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
            target: { value: 'WrongPassword' }
        });

        fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));

        await waitFor(() => {
            // It should call getAuthError, which will return the 401 message we configured
            expect(toast.error).toHaveBeenCalledWith('Incorrect email or password. Please try again.');
        });
    });

    it('should open ForgotPasswordDialog when clicked', () => {
        renderWithRouter(<LoginForm onSwitchToSignUp={vi.fn()} />);

        fireEvent.click(screen.getByText(/Forgot Password\?/i));

        // It should render the dialog
        expect(screen.getByText('Forgot Password?', { selector: 'h2' })).toBeInTheDocument();
    });
});
