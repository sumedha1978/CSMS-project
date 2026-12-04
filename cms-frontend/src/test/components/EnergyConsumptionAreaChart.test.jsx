import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import EnergyConsumptionAreaChart from '../../components/features/siteOverview/EnergyConsumptionAreaChart';
import { kpiService } from '../../services';

// Mock Recharts to avoid issues in JSDOM and easily test the data passed to components
vi.mock('recharts', () => ({
    ResponsiveContainer: ({ children }) => <div data-testid="responsive-container">{children}</div>,
    AreaChart: ({ children, data }) => <div data-testid="area-chart" data-chart-data={JSON.stringify(data)}>{children}</div>,
    Area: () => <div data-testid="area" />,
    XAxis: ({ dataKey, interval }) => <div data-testid="xaxis" data-key={dataKey} data-interval={interval} />,
    YAxis: () => <div data-testid="yaxis" />,
    CartesianGrid: () => <div data-testid="cartesian-grid" />,
    Tooltip: ({ content }) => <div data-testid="tooltip" data-content-present={content ? 'true' : 'false'} />,
}));

vi.mock('../../services', () => ({
    kpiService: {
        getEnergyConsumption: vi.fn(),
    }
}));

vi.mock('../../utils/errorHandler', () => ({
    handleApiError: vi.fn(),
}));

describe('EnergyConsumptionAreaChart', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should render the chart component with 7D range by default', async () => {
        const mockDailyData = [
            { date: '2026-05-21T00:00:00Z', energyValue: 12.5 },
            { date: '2026-05-22T00:00:00Z', energyValue: 15.0 },
        ];
        kpiService.getEnergyConsumption.mockResolvedValueOnce(mockDailyData);

        render(<EnergyConsumptionAreaChart />);

        // Verify initial call is with default range 7
        expect(kpiService.getEnergyConsumption).toHaveBeenCalledWith({
            siteId: undefined,
            days: 7,
            startDate: undefined,
            endDate: undefined,
        });

        // Verify chart container rendering
        expect(screen.getByText('Energy Consumption')).toBeInTheDocument();

        await waitFor(() => {
            const chart = screen.getByTestId('area-chart');
            expect(chart).toBeInTheDocument();
            
            const chartData = JSON.parse(chart.getAttribute('data-chart-data'));
            expect(chartData).toHaveLength(2);
            expect(chartData[0].displayDate).toBe('21 May');
            expect(chartData[0].energyValue).toBe(12.5);
            expect(chartData[1].displayDate).toBe('22 May');
            expect(chartData[1].energyValue).toBe(15.0);
        });
    });

    it('should fetch hourly data when externalRange is set to 0 (Today)', async () => {
        const mockHourlyData = [
            { timestamp: '2026-05-28T00:00:00Z', energyValue: 2.5 },
            { timestamp: '2026-05-28T01:00:00Z', energyValue: 3.1 },
        ];
        kpiService.getEnergyConsumption.mockResolvedValueOnce(mockHourlyData);

        render(<EnergyConsumptionAreaChart range={0} />);

        // Today range calls getEnergyConsumption with 0
        expect(kpiService.getEnergyConsumption).toHaveBeenCalledWith({
            siteId: undefined,
            days: 0,
            startDate: undefined,
            endDate: undefined,
        });

        await waitFor(() => {
            const chart = screen.getByTestId('area-chart');
            const chartData = JSON.parse(chart.getAttribute('data-chart-data'));
            
            // Should now have 25 buckets (0h to 24h)
            expect(chartData).toHaveLength(25);

            // Find the buckets. Note: In UTC test env, 00:00Z is 0h, 01:00Z is 1h.
            // In other timezones, they will be shifted, but we can check for non-zero values.
            const nonZeroBuckets = chartData.filter(b => b.energyValue > 0);
            expect(nonZeroBuckets.length).toBeGreaterThan(0);
            
            // Verify alternate ticks interval on Today view
            const xAxis = screen.getByTestId('xaxis');
            expect(xAxis.getAttribute('data-interval')).toBe('1');
        });
    });

    it('should propagate siteId prop to kpiService.getEnergyConsumption', async () => {
        kpiService.getEnergyConsumption.mockResolvedValueOnce([]);

        render(<EnergyConsumptionAreaChart siteId="site-456" />);

        expect(kpiService.getEnergyConsumption).toHaveBeenCalledWith({
            siteId: 'site-456',
            days: 7,
            startDate: undefined,
            endDate: undefined,
        });
    });
});
