import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import ForgotPasswordDialog from '../../components/features/auth/ForgotPasswordDialog';
import passwordResetService from '../../services/passwordResetService';

vi.mock('../../services/passwordResetService');

describe('ForgotPasswordDialog', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should render dialog when open is true', () => {
        render(<ForgotPasswordDialog open={true} onClose={vi.fn()} />);
        
        expect(screen.getByText('Forgot Password?')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Enter your email')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Submit Request/i })).toBeInTheDocument();
    });

    it('should not render dialog when open is false', () => {
        render(<ForgotPasswordDialog open={false} onClose={vi.fn()} />);
        
        expect(screen.queryByText('Forgot Password?')).not.toBeInTheDocument();
    });

    it('should show error for empty email', async () => {
        render(<ForgotPasswordDialog open={true} onClose={vi.fn()} />);
        
        fireEvent.click(screen.getByRole('button', { name: /Submit Request/i }));
        
        await waitFor(() => {
            expect(screen.getByText('Email is required')).toBeInTheDocument();
        });
    });

    it('should show error for invalid email', async () => {
        render(<ForgotPasswordDialog open={true} onClose={vi.fn()} />);
        
        fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
            target: { value: 'invalid-email' }
        });
        fireEvent.click(screen.getByRole('button', { name: /Submit Request/i }));
        
        await waitFor(() => {
            expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument();
        });
    });

    it('should call passwordResetService and show success on valid submission', async () => {
        passwordResetService.createRequest.mockReturnValueOnce(true);
        
        render(<ForgotPasswordDialog open={true} onClose={vi.fn()} />);
        
        fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
            target: { value: 'test@example.com' }
        });
        fireEvent.click(screen.getByRole('button', { name: /Submit Request/i }));
        
        await waitFor(() => {
            expect(passwordResetService.createRequest).toHaveBeenCalledWith('test@example.com');
            expect(screen.getByText('Request Submitted!')).toBeInTheDocument();
            expect(screen.getByText(/Your password reset request has been sent to the administrator/i)).toBeInTheDocument();
        });
    });

    it('should handle already pending error appropriately', async () => {
        const error = new Error('already pending');
        passwordResetService.createRequest.mockImplementationOnce(() => {
            throw error;
        });
        
        render(<ForgotPasswordDialog open={true} onClose={vi.fn()} />);
        
        fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
            target: { value: 'test@example.com' }
        });
        fireEvent.click(screen.getByRole('button', { name: /Submit Request/i }));
        
        await waitFor(() => {
            expect(screen.getByText(/A reset request for this email is already pending/i)).toBeInTheDocument();
        });
    });

    it('should handle generic errors appropriately', async () => {
        const error = new Error('Network Error');
        passwordResetService.createRequest.mockImplementationOnce(() => {
            throw error;
        });
        
        render(<ForgotPasswordDialog open={true} onClose={vi.fn()} />);
        
        fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
            target: { value: 'test@example.com' }
        });
        fireEvent.click(screen.getByRole('button', { name: /Submit Request/i }));
        
        await waitFor(() => {
            expect(screen.getByText(/Unable to submit your request right now/i)).toBeInTheDocument();
        });
    });

    it('should call onClose when cancel button is clicked', () => {
        const onCloseMock = vi.fn();
        render(<ForgotPasswordDialog open={true} onClose={onCloseMock} />);
        
        fireEvent.click(screen.getByRole('button', { name: /Cancel/i }));
        
        expect(onCloseMock).toHaveBeenCalledTimes(1);
    });

    it('should call onClose when got it button is clicked after success', async () => {
        passwordResetService.createRequest.mockReturnValueOnce(true);
        const onCloseMock = vi.fn();
        
        render(<ForgotPasswordDialog open={true} onClose={onCloseMock} />);
        
        fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
            target: { value: 'test@example.com' }
        });
        fireEvent.click(screen.getByRole('button', { name: /Submit Request/i }));
        
        await waitFor(() => {
            expect(screen.getByText('Request Submitted!')).toBeInTheDocument();
        });

        fireEvent.click(screen.getByRole('button', { name: /Close/i }));
        
        expect(onCloseMock).toHaveBeenCalledTimes(1);
    });
});
