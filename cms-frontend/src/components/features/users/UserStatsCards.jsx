import React from 'react';
import { Box } from '@mui/material';
import ShieldIcon from '@mui/icons-material/Security';
import PeopleIcon from '@mui/icons-material/People';
import { StatsCard } from '../../common';

export default function UserStatsCards({ stats }) {
    const { total, admins, managers, engineers, support, customers } = stats;

    return (
        <Box
            sx={{
                display: 'grid',
                gridTemplateColumns: { 
                    xs: '1fr', 
                    sm: 'repeat(2, 1fr)', 
                    md: 'repeat(3, 1fr)', 
                    lg: 'repeat(6, 1fr)' // Adjusted for more cards
                },
                gap: 2,
            }}
        >
            <StatsCard
                title="Total Users"
                value={total}
                icon={<PeopleIcon />}
                color="#2563eb"
                iconGradient="linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)"
                delay={0}
            />
            <StatsCard
                title="Administrators"
                value={admins}
                icon={<ShieldIcon />}
                color="#7c3aed"
                iconGradient="linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%)"
                delay={1}
            />
            <StatsCard
                title="Managers"
                value={managers}
                icon={<PeopleIcon />}
                color="#0891b2"
                iconGradient="linear-gradient(135deg, #cffafe 0%, #a5f3fc 100%)"
                delay={2}
            />
            <StatsCard
                title="Support"
                value={support}
                icon={<PeopleIcon />}
                color="#854d0e"
                iconGradient="linear-gradient(135deg, #fef9c3 0%, #fef3c7 100%)"
                delay={3}
            />
            <StatsCard
                title="Engineers"
                value={engineers}
                icon={<PeopleIcon />}
                color="#d97706"
                iconGradient="linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)"
                delay={4}
            />
            <StatsCard
                title="Customers"
                value={customers}
                icon={<PeopleIcon />}
                color="#475569"
                iconGradient="linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)"
                delay={5}
            />
        </Box>
    );
}
