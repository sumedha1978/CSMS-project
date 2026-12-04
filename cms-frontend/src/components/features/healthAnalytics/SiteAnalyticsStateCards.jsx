import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Box } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import LocationIcon from '@mui/icons-material/LocationOn';
import CheckIcon from '@mui/icons-material/CheckCircle';
import WarningIcon from '@mui/icons-material/Warning';
import AlertIcon from '@mui/icons-material/ErrorOutline';
import RevenueIcon from '@mui/icons-material/CurrencyRupee';
import { StatsCard } from "../../common";
import healthAnalyticsService from '../../../services/HealthAnalytics/HealthAnalyticsService';
import { useGlobalWebSocket } from '../../../contexts/WebSocketContext';
import { mergeCompanyKPI } from '../../../utils/mergeData';
import { shouldApplyLiveWS } from '../../../utils/rangeUtils';


/**
 * Site Analytics KPI Cards Component
 * Uses centralized mergeCompanyKPI: REST is truth, WS patches it.
 */
const SiteAnalyticsStateCards = ({ range, refreshTrigger = 0 }) => {
  // REST baseline — stored in canonical API shape (not re-mapped)
  const [restKPI, setRestKPI] = useState(null);

  const { wsCompanyKPI, wsCompanyHealth, triggerRestSync } = useGlobalWebSocket();

  const fetchStateCardsData = useCallback(async () => {
    try {
      let options = {};
      if (typeof range === 'object' && range !== null) {
        options = { ...range };
      } else if (range === 'Today' || range === 'today' || range === 0 || range === '0' || range === '1D') {
        options = { days: 0 };
      } else {
        const daysNum = parseInt(String(range), 10);
        options = { days: isNaN(daysNum) ? 7 : daysNum };
      }

      const response = await healthAnalyticsService.getHealthAnalyticsCards(options);

      if (response?.status === true && response?.data) {
        // Store raw API shape — mergeCompanyKPI expects canonical field names
        setRestKPI(response.data);
      }
    } catch (error) {
      console.error("Error fetching health analytics cards:", error);
    }
   }, [range]);

  useEffect(() => {
    fetchStateCardsData();
  }, [fetchStateCardsData, refreshTrigger]);

  const syncDebounceRef = useRef(null);
  useEffect(() => {
    if (triggerRestSync > 0) {
      clearTimeout(syncDebounceRef.current);
      syncDebounceRef.current = setTimeout(() => {
        fetchStateCardsData();
      }, 5000);
    }
    return () => clearTimeout(syncDebounceRef.current);
  }, [triggerRestSync, fetchStateCardsData]);

  // ─── Single merge: REST is truth, WS patches non-null fields on top (Today/Real-time mode only) ───
  const isLiveMode = shouldApplyLiveWS(range);
  const baseMerged = isLiveMode ? mergeCompanyKPI(restKPI, wsCompanyKPI) : (restKPI || {});
  const merged = (isLiveMode && wsCompanyHealth)
    ? {
        ...baseMerged,
        averageUptime: wsCompanyHealth.avgUptimePercentage ?? baseMerged.averageUptime,
      }
    : baseMerged;

  let healthy = merged.healthySites || 0;
  let warning = merged.warningSites || 0;
  let critical = merged.criticalSites || 0;
  const rawTotal = merged.totalSites || 0;

  // Ensure category sum matches total
  const catSum = healthy + warning + critical;
  if (rawTotal > 0 && catSum < rawTotal) {
    const unallocated = rawTotal - catSum;
    if (critical > 0) critical += unallocated;
    else if (warning > 0) warning += unallocated;
    else healthy += unallocated;
  }

  const finalStats = {
    total: rawTotal,
    healthy,
    warning,
    critical,
    avgUptime: Number(merged.averageUptime) || 0,
    revenue: Number(merged.totalRevenue) || 0,
  };

  const formatRevenue = (amount) => {
    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount === 0) return "₹0";
    if (numAmount >= 100000) return `₹${(numAmount / 100000).toFixed(2)}L`;
    if (numAmount >= 1000) return `₹${(numAmount / 1000).toFixed(1)}K`;
    return `₹${numAmount.toFixed(0)}`;
  };

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr",
          sm: "repeat(2, 1fr)",
          md: "repeat(3, 1fr)",
          lg: "repeat(3, minmax(0, 1fr))",
          xl: "repeat(6, minmax(0, 1fr))",
        },
        gap: { xs: 1.5, md: 2 },
        mb: 3,
      }}
    >
      <StatsCard
        title="TOTAL SITES"
        value={finalStats.total}
        icon={<LocationIcon />}
        color="#6366f1"
        iconGradient="linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%)"
        delay={0}
        height={100}
      />

      <StatsCard
        title="HEALTHY SITES"
        value={finalStats.healthy}
        icon={<CheckIcon />}
        color="#22c55e"
        iconGradient="linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)"
        delay={1}
        height={100}
      />

      <StatsCard
        title="WARNING SITES"
        value={finalStats.warning}
        icon={<WarningIcon />}
        color="#f59e0b"
        iconGradient="linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)"
        delay={2}
        height={100}
      />

      <StatsCard
        title="CRITICAL SITES"
        value={finalStats.critical}
        icon={<AlertIcon />}
        color="#ef4444"
        iconGradient="linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)"
        delay={3}
        height={100}
      />

      <StatsCard
        title="AVG UPTIME"
        value={`${finalStats.avgUptime.toFixed(1)}%`}
        icon={<TrendingUpIcon />}
        color="#8b5cf6"
        iconGradient="linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%)"
        delay={4}
        height={100}
      />

      <StatsCard
        title="TOTAL REVENUE"
        value={formatRevenue(finalStats.revenue)}
        icon={<RevenueIcon />}
        color="#059669"
        iconGradient="linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)"
        delay={5}
        height={100}
      />
    </Box>
  );
};

export default SiteAnalyticsStateCards;