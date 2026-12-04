package com.cstech.cms.service;

import com.cstech.cms.dto.analytics.HealthCardsResponse;
import com.cstech.cms.dto.analytics.SiteAlertsSummaryResponse;
import com.cstech.cms.dto.analytics.TopIssueResponse;
import com.cstech.cms.response.PageResponse;

import java.util.List;

public interface AnalyticsService {

    HealthCardsResponse getHealthCards(Long siteId, Integer days);

    List<?> getHealthTrend(Long siteId, Integer days, String timezone);

    PageResponse<TopIssueResponse> getTopIssues(Long siteId, Integer days, String search, Integer page, Integer size);

    List<?> getHealthVsRevenue(Long siteId, Integer days);

    List<SiteAlertsSummaryResponse> getSitesAlertsSummary();
}
