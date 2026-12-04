import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import TransactionStatsCards from '../../components/features/transactions/TransactionStatsCards';

describe('TransactionStatsCards', () => {
    it('renders with default empty stats without crashing', () => {
        render(<TransactionStatsCards stats={undefined} totalRevenue={0} />);
        expect(screen.getByText('Total Transactions')).toBeInTheDocument();
        expect(screen.getByText('Completed')).toBeInTheDocument();
        expect(screen.getByText('Total Energy')).toBeInTheDocument();
        expect(screen.getByText('Avg Duration')).toBeInTheDocument();
    });

    it('renders populated stats correctly', () => {
        const stats = {
            total: 15,
            completed: 10,
            totalEnergy: 150.5,
            avgDuration: 3600000 // 1 hour
        };
        render(<TransactionStatsCards stats={stats} totalRevenue={0} />);
        expect(screen.getByText('15')).toBeInTheDocument();
        expect(screen.getByText('10')).toBeInTheDocument();
        expect(screen.getByText('150.50 kWh')).toBeInTheDocument();
        expect(screen.getByText('1h 0m')).toBeInTheDocument();
    });
});
