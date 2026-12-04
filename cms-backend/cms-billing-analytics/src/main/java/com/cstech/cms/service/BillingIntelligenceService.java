package com.cstech.cms.service;

import com.cstech.cms.dto.billing.HierarchyDetailItemResponse;
import com.cstech.cms.dto.billing.HierarchyFilterRequest;
import com.cstech.cms.dto.billing.HierarchyTreeNodeResponse;
import com.cstech.cms.dto.billing.RevenueFilterRequest;
import com.cstech.cms.dto.billing.RevenueIntelligenceSummaryResponse;
import com.cstech.cms.dto.billing.SiteRevenueShareResponse;
import com.cstech.cms.response.PageResponse;

import java.time.LocalDate;
import java.util.List;

public interface BillingIntelligenceService {

    RevenueIntelligenceSummaryResponse getRevenueIntelligenceSummary(RevenueFilterRequest request);

    RevenueIntelligenceSummaryResponse getRevenueIntelligenceSummary(
            Long siteId,
            Integer days,
            LocalDate startDate,
            LocalDate endDate,
            String timezone,
            Integer page,
            Integer size
    );

    PageResponse<SiteRevenueShareResponse> getSiteWiseRevenueShare(RevenueFilterRequest request);

    PageResponse<SiteRevenueShareResponse> getSiteWiseRevenueShare(
            Long siteId,
            Integer days,
            LocalDate startDate,
            LocalDate endDate,
            String timezone,
            Integer page,
            Integer size
    );

    List<HierarchyTreeNodeResponse> getHierarchyTree(HierarchyFilterRequest filter);

    PageResponse<HierarchyDetailItemResponse> getHierarchyDetails(HierarchyFilterRequest filter);
}
