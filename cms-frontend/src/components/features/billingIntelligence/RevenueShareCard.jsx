import { Box } from "@mui/material";
import { useEffect, useState, useMemo } from "react";
import RevenueShareChart from "./RevenueShareChart";
import billingIntelligenceService from "../../../services/billingIntelligence/billingIntelligenceService";
import { useGlobalWebSocket } from "../../../contexts/WebSocketContext";
import { isTodayDateRange } from "../../../utils/rangeUtils";

export default function RevenueShareCard({startDate, endDate}) {
  const [siteRevenueData, setSiteRevenueData] = useState([]);
  const { wsSiteRevenueShare } = useGlobalWebSocket();

  const fetchSiteRevenueShare = async () => {
    try {
      const response = await billingIntelligenceService.getSiteRevenueShare({
        startDate,
        endDate,
        timezone: "Asia/Kolkata",
        page: 0,
        size: 10,
      });

      if (response.status) {
        setSiteRevenueData(response.data.content || []);
      }
    } catch (error) {
      console.error("Site Revenue Share Error:", error);
    }
  };

  useEffect(() => {
    fetchSiteRevenueShare();
  }, [startDate, endDate]);

  const isLive = isTodayDateRange(startDate, endDate);
  const effectiveShareData = useMemo(() => {
    // _envelopeSiteId is null for company-wide pushes, a number for site-scoped pushes.
    const isCompanyWide = wsSiteRevenueShare?._envelopeSiteId === null;
    if (!isLive || !wsSiteRevenueShare || !isCompanyWide) return siteRevenueData;
    const wsContent = wsSiteRevenueShare.content || wsSiteRevenueShare.data?.content || wsSiteRevenueShare;
    return Array.isArray(wsContent) ? wsContent : siteRevenueData;
  }, [siteRevenueData, wsSiteRevenueShare, isLive]);

  return (
    <Box
      sx={{
        bgcolor: "#fff",
        border: "1px solid #E5E7EB",
        borderRadius: 3,
        p: 2,
      }}
    >
      <RevenueShareChart data={effectiveShareData} />
    </Box>
  );
}
