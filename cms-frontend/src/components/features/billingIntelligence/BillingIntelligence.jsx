import React, { useState, useEffect, useMemo } from "react";
import { Box, Grid } from "@mui/material";

import BillingIntelligenceHeader from "./BillingIntelligenceHeader";
import BillingStatsCards from "./BillingStatsCards";
import RevenueSummary from "./RevenueSummary";
import RevenueTable from "./RevenueTable";
import RevenueGroupBy from "./RevenueGroupBy";
import PerformanceSummaryCard from "./PerformanceSummaryCard";
import RevenueShareCard from "./RevenueShareCard";
import HierarchyTree from "./HierarchyTree";
import billingIntelligenceService from "../../../services/billingIntelligence/billingIntelligenceService";
import { useGlobalWebSocket } from "../../../contexts/WebSocketContext";
import { isTodayDateRange } from "../../../utils/rangeUtils";

export default function BillingIntelligence() {
  const [loading, setLoading] = useState(false);
  const [groupBy, setGroupBy] = useState("location");
  const [selectedState, setSelectedState] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);
  const [selectedSite, setSelectedSite] = useState(null);
  const [selectedCharger, setSelectedCharger] = useState(null);
  const [selectedConnector, setSelectedConnector] = useState(null);
  const today = new Date().toISOString().split("T")[0];
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);

  const [range, setRange] = useState(0);

  // Centralized revenue summary fetch (single REST call shared by 3 components)
  const [revenueSummary, setRevenueSummary] = useState(null);
  const { wsRevenueSummary } = useGlobalWebSocket();

  const fetchRevenueSummary = async () => {
    try {
      const response = await billingIntelligenceService.getRevenueSummary({
        startDate,
        endDate,
        timezone: "Asia/Kolkata",
        page: 0,
        size: 10,
      });
      setRevenueSummary(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchRevenueSummary();
  }, [startDate, endDate]);

  const isLive = isTodayDateRange(startDate, endDate);
  const effectiveSummary = useMemo(() => {
    // _envelopeSiteId is null for company-wide pushes, a number for site-scoped pushes.
    // Only overlay WS data when the backend pushed a company-wide frame.
    const isCompanyWide = wsRevenueSummary?._envelopeSiteId === null;
    if (!isLive || !wsRevenueSummary || !isCompanyWide) return revenueSummary;
    return { ...revenueSummary, ...wsRevenueSummary };
  }, [revenueSummary, wsRevenueSummary, isLive]);

  const handleRefresh = async () => {
    setLoading(true);
    await fetchRevenueSummary();
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  };
  const handleDownload = () => {
    console.log("Download clicked");

    // Download CSV/PDF logic here
  };
  useEffect(() => {
    console.log("Selected Range:", range);
  }, [range]);

  return (
    <Box
      sx={{
        p: 3,
        display: "flex",
        flexDirection: "column",
        gap: 1,
      }}
    >
      <BillingIntelligenceHeader
        isRefreshing={loading}
        onRefreshClick={handleRefresh}
        onDownload={handleDownload}
        startDate={startDate}
        endDate={endDate}
        onDateChange={(start, end) => {
          setStartDate(start);
          setEndDate(end);
        }}
      />
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        <Box flex={1}>
          <BillingStatsCards effectiveSummary={effectiveSummary} />
          {/* Summary Section */}
          <Box
            sx={{
              mt: 2,
              display: "grid",
              gap: 2,
              gridTemplateColumns: {
                xs: "1fr",
                sm: "1fr",
                md: "1fr",
                lg: "1.2fr 1fr 1.3fr",
              },
            }}
          >
            <RevenueSummary effectiveSummary={effectiveSummary} />

            <PerformanceSummaryCard effectiveSummary={effectiveSummary} />

            <RevenueShareCard startDate={startDate} endDate={endDate} />
          </Box>
          <Box
            sx={{
              display: "grid",
              gap: 2,
              mt: 2,
              alignItems: "stretch",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "1fr",
                md: "280px minmax(0,1fr)",
                lg: "320px minmax(0,1fr)",
                xl: "340px minmax(0,1fr)",
              },
            }}
          >
            <HierarchyTree
              startDate={startDate}
              endDate={endDate}
              onStateSelect={(state) => {
                setSelectedState(state);
                setSelectedCity(null);
                setSelectedSite(null);
                setSelectedCharger(null);
                setSelectedConnector(null);
              }}
              onCitySelect={(city) => {
                setSelectedCity(city);
                setSelectedSite(null);
                setSelectedCharger(null);
                setSelectedConnector(null);
              }}
              onSiteSelect={(site) => {
                setSelectedSite(site);
                setSelectedCharger(null);
                setSelectedConnector(null);
              }}
              onChargerSelect={(charger) => {
                setSelectedCharger(charger);
                setSelectedConnector(null);
              }}
              onConnectorSelect={(connector) => {
                setSelectedConnector(connector);
              }}
              clearState={() => {
                setSelectedState(null);
                setSelectedCity(null);
                setSelectedSite(null);
                setSelectedCharger(null);
                setSelectedConnector(null);
              }}
              clearCity={() => {
                setSelectedCity(null);
                setSelectedSite(null);
                setSelectedCharger(null);
                setSelectedConnector(null);
              }}
              clearSite={() => {
                setSelectedSite(null);
                setSelectedCharger(null);
                setSelectedConnector(null);
              }}
              clearCharger={() => {
                setSelectedCharger(null);
                setSelectedConnector(null);
              }}
            />

            <RevenueTable
              startDate={startDate}
              endDate={endDate}
              selectedState={selectedState}
              selectedCity={selectedCity}
              selectedSite={selectedSite}
              selectedCharger={selectedCharger}
            />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
