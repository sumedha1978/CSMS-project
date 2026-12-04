import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import SiteHealthRankingCard from '../../components/features/siteOverview/SiteHealthRankingCard';

const renderWithRouter = (ui) => {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe('SiteHealthRankingCard', () => {
  it('should render without crashing when no data is provided', () => {
    renderWithRouter(<SiteHealthRankingCard />);
    expect(screen.getByText('Site Health Ranking')).toBeInTheDocument();
    expect(screen.getByText('No health data available')).toBeInTheDocument();
  });

  it('should render health data when provided', () => {
    const mockData = [
      { siteId: 1, siteName: 'Site A', healthScore: 90, status: 'HEALTHY' },
      { siteId: 2, siteName: 'Site B', healthScore: 40, status: 'DEGRADED' },
    ];
    renderWithRouter(<SiteHealthRankingCard healthRanking={mockData} />);
    expect(screen.getByText('Site A')).toBeInTheDocument();
    expect(screen.getByText('90%')).toBeInTheDocument();
    expect(screen.getByText('Site B')).toBeInTheDocument();
    expect(screen.getByText('40%')).toBeInTheDocument();
  });

  it('should show action button when showAction is true', () => {
    renderWithRouter(<SiteHealthRankingCard showAction={true} />);
    expect(screen.getByRole('button', { name: /View All Analytics/i })).toBeInTheDocument();
  });

  it('should not show action button when showAction is false', () => {
    renderWithRouter(<SiteHealthRankingCard showAction={false} />);
    expect(screen.queryByRole('button', { name: /View All Analytics/i })).not.toBeInTheDocument();
  });
});
