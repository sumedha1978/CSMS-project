package com.cstech.cms.service;

import com.cstech.cms.dto.analytics.HealthCardsResponse;
import com.cstech.cms.dto.analytics.HealthOverviewResponse;
import com.cstech.cms.dto.analytics.SiteAlertsSummaryResponse;
import com.cstech.cms.dto.analytics.SiteUtilizationHeatmapResponse;
import com.cstech.cms.dto.analytics.TopIssueResponse;
import com.cstech.cms.response.PageResponse;

import java.time.LocalDate;
import java.util.List;

public interface AnalyticsService {

    HealthCardsResponse getHealthCards(Long siteId, Integer days, LocalDate startDate, LocalDate endDate);

    HealthOverviewResponse getHealthOverview(Long siteId, Integer days, LocalDate startDate, LocalDate endDate);

    List<?> getHealthTrend(Long siteId, Integer days, LocalDate startDate, LocalDate endDate, String timezone);

    PageResponse<TopIssueResponse> getTopIssues(Long siteId, Integer days, LocalDate startDate, LocalDate endDate, String search, Integer page, Integer size);

    List<?> getHealthVsRevenue(Long siteId, Integer days, LocalDate startDate, LocalDate endDate, String timezone);

    List<SiteUtilizationHeatmapResponse> getUtilizationHeatmap(Long siteId, Integer days, LocalDate startDate, LocalDate endDate, String timezone);

    List<SiteAlertsSummaryResponse> getSitesAlertsSummary();
}
