import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import SignUpForm from '../../components/features/auth/SignUpForm';
import authService from '../../services/authService';
import toast from 'react-hot-toast';

vi.mock('../../services/authService');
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

const renderWithRouter = (ui) => {
    return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe('SignUpForm', () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it('should render the signup form', () => {
        renderWithRouter(<SignUpForm onSwitchToLogin={vi.fn()} />);

        expect(screen.getByPlaceholderText('Your full name')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Enter your email')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Enter your phone number')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Create a password')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Confirm your password')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Create Account/i })).toBeInTheDocument();
    });

    it('should display validation error for empty name', async () => {
        renderWithRouter(<SignUpForm onSwitchToLogin={vi.fn()} />);

        fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

        await waitFor(() => {
            expect(toast.error).toHaveBeenCalledWith('Full name is required');
        });
    });

    it('should display validation error for invalid email', async () => {
        renderWithRouter(<SignUpForm onSwitchToLogin={vi.fn()} />);

        fireEvent.change(screen.getByPlaceholderText('Your full name'), {
            target: { value: 'John Doe' }
        });
        fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
            target: { value: 'invalid-email' }
        });
        fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

        await waitFor(() => {
            expect(toast.error).toHaveBeenCalledWith('Please enter a valid email address');
        });
    });

    it('should display validation error for password mismatch', async () => {
        renderWithRouter(<SignUpForm onSwitchToLogin={vi.fn()} />);

        fireEvent.change(screen.getByPlaceholderText('Your full name'), {
            target: { value: 'John Doe' }
        });
        fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
            target: { value: 'test@example.com' }
        });
        fireEvent.change(screen.getByPlaceholderText('Enter your phone number'), {
            target: { value: '9876543210' }
        });
        fireEvent.change(screen.getByPlaceholderText('Create a password'), {
            target: { value: 'Password123!' }
        });
        fireEvent.change(screen.getByPlaceholderText('Confirm your password'), {
            target: { value: 'DifferentPassword123!' }
        });
        fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

        await waitFor(() => {
            expect(toast.error).toHaveBeenCalledWith('Passwords do not match');
        });
    });

    it('should call authService.register and switch to login on success', async () => {
        authService.register.mockResolvedValueOnce({});
        const onSwitchToLogin = vi.fn();

        renderWithRouter(<SignUpForm onSwitchToLogin={onSwitchToLogin} />);

        fireEvent.change(screen.getByPlaceholderText('Your full name'), {
            target: { value: 'John Doe' }
        });
        fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
            target: { value: 'test@example.com' }
        });
        fireEvent.change(screen.getByPlaceholderText('Enter your phone number'), {
            target: { value: '9876543210' }
        });
        fireEvent.change(screen.getByPlaceholderText('Create a password'), {
            target: { value: 'Password123!' }
        });
        fireEvent.change(screen.getByPlaceholderText('Confirm your password'), {
            target: { value: 'Password123!' }
        });

        fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

        await waitFor(() => {
            expect(authService.register).toHaveBeenCalledWith({
                name: 'John Doe',
                email: 'test@example.com',
                password: 'Password123!',
                role: 'ENGINEER',
                phoneNumber: '9876543210'
            });
            expect(toast.success).toHaveBeenCalledWith('Registration successful! Please login.');
            expect(onSwitchToLogin).toHaveBeenCalled();
        });
    });

    it('should display user friendly error on registration failure', async () => {
        const error = new Error('Conflict');
        error.response = { status: 409 };
        authService.register.mockRejectedValueOnce(error);

        renderWithRouter(<SignUpForm onSwitchToLogin={vi.fn()} />);

        fireEvent.change(screen.getByPlaceholderText('Your full name'), {
            target: { value: 'John Doe' }
        });
        fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
            target: { value: 'test@example.com' }
        });
        fireEvent.change(screen.getByPlaceholderText('Enter your phone number'), {
            target: { value: '9876543210' }
        });
        fireEvent.change(screen.getByPlaceholderText('Create a password'), {
            target: { value: 'Password123!' }
        });
        fireEvent.change(screen.getByPlaceholderText('Confirm your password'), {
            target: { value: 'Password123!' }
        });

        fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

        await waitFor(() => {
            expect(toast.error).toHaveBeenCalledWith('An account with this email already exists. Please sign in instead.');
        });
    });
});
