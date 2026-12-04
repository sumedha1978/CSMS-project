import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import AddChargerDialog from '../../components/features/chargers/AddChargerDialog';

describe('AddChargerDialog', () => {
    const mockOnClose = vi.fn();
    const mockOnSubmit = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    const renderDialog = (props = {}) => {
        return render(
            <AddChargerDialog
                open={true}
                onClose={mockOnClose}
                onSubmit={mockOnSubmit}
                isSubmitting={false}
                {...props}
            />
        );
    };

    it('renders the dialog with all fields', () => {
        renderDialog();
        expect(screen.getByText('Add New Charger')).toBeInTheDocument();
        expect(screen.getByLabelText(/Charger ID/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Vendor/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Model/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Address/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Latitude/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Longitude/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Capacity/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Firmware Version/i)).toBeInTheDocument();
    });

    it('shows validation errors for required fields on empty submit', async () => {
        renderDialog();
        fireEvent.click(screen.getByRole('button', { name: /Add Charger/i }));

        await waitFor(() => {
            expect(screen.getByText('Vendor is required')).toBeInTheDocument();
            expect(screen.getByText('Model is required')).toBeInTheDocument();
            // Charger ID has a min length error
            expect(screen.getByText('Charger ID must be at least 3 characters')).toBeInTheDocument();
        });
        
        expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('shows validation error for invalid Charger ID format', async () => {
        renderDialog();
        
        fireEvent.change(screen.getByLabelText(/Charger ID/i), { target: { value: 'ID with spaces' } });
        fireEvent.click(screen.getByRole('button', { name: /Add Charger/i }));

        await waitFor(() => {
            expect(screen.getByText('Charger ID can only contain letters, numbers, hyphens, and underscores')).toBeInTheDocument();
        });
    });

    it('calls onSubmit with correct data when form is valid', async () => {
        renderDialog();

        fireEvent.change(screen.getByLabelText(/Charger ID/i), { target: { value: 'CHARGER_001' } });
        fireEvent.change(screen.getByLabelText(/Vendor/i), { target: { value: 'Alfen BV' } });
        fireEvent.change(screen.getByLabelText(/Model/i), { target: { value: 'Eve Single Pro-line' } });
        fireEvent.change(screen.getByLabelText(/Latitude/i), { target: { value: '26.9124' } });
        fireEvent.change(screen.getByLabelText(/Longitude/i), { target: { value: '75.7873' } });
        fireEvent.change(screen.getByLabelText(/Capacity/i), { target: { value: '22' } });

        fireEvent.click(screen.getByRole('button', { name: /Add Charger/i }));

        await waitFor(() => {
            expect(mockOnSubmit).toHaveBeenCalledWith({
                chargerId: 'CHARGER_001',
                vendor: 'Alfen BV',
                model: 'Eve Single Pro-line',
                address: '',
                latitude: 26.9124,
                longitude: 75.7873,
                capacityKw: 22,
                firmware_version: '',
            });
        });
    });

    it('calls onClose when Cancel button is clicked', () => {
        renderDialog();
        fireEvent.click(screen.getByRole('button', { name: /Cancel/i }));
        expect(mockOnClose).toHaveBeenCalled();
    });
});
