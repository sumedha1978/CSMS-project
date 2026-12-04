package com.cstech.cms.websocket;

import com.cstech.cms.context.TenantContext;
import com.cstech.cms.dto.billing.BillingRealtimeEvent;
import com.cstech.cms.dto.billing.HierarchyDetailItemResponse;
import com.cstech.cms.dto.billing.HierarchyFilterRequest;
import com.cstech.cms.dto.billing.HierarchyTreeNodeResponse;
import com.cstech.cms.dto.billing.RevenueFilterRequest;
import com.cstech.cms.dto.billing.RevenueIntelligenceSummaryResponse;
import com.cstech.cms.dto.billing.SiteRevenueShareResponse;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.service.BillingIntelligenceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.socket.WebSocketSession;

import java.time.Instant;
import java.util.List;
import java.util.Set;

@Service
@Slf4j
@RequiredArgsConstructor
public class BillingRealtimePublisher {

    private final BillingIntelligenceService billingIntelligenceService;
    private final BillingWebSocketHandler billingWebSocketHandler;

    public void publishAllSections(Long companyId, Long siteId) {
        if (billingWebSocketHandler.getActiveConnectionCount() == 0) {
            return;
        }

        publishRevenueSummary(companyId, siteId);
        publishSiteRevenueShare(companyId, siteId);
        publishHierarchyTree(companyId, siteId);
        publishHierarchyDetails(companyId, siteId);
    }

    public void publishRevenueSummary(Long companyId, Long siteId) {
        try {
            if (companyId != null) TenantContext.setCurrentTenant(companyId);

            RevenueFilterRequest filter = RevenueFilterRequest.builder()
                    .siteId(siteId)
                    .days(30)
                    .page(0)
                    .size(10)
                    .build();

            RevenueIntelligenceSummaryResponse summary = billingIntelligenceService.getRevenueIntelligenceSummary(filter);

            BillingRealtimeEvent event = BillingRealtimeEvent.builder()
                    .section("REVENUE_SUMMARY")
                    .eventName("BILLING_SUMMARY_UPDATED")
                    .timestamp(Instant.now().toString())
                    .companyId(companyId)
                    .siteId(siteId)
                    .data(summary)
                    .build();

            billingWebSocketHandler.broadcastEvent(companyId, event);
        } catch (Exception e) {
            log.error("Error publishing real-time REVENUE_SUMMARY event", e);
        } finally {
            TenantContext.clear();
        }
    }

    public void publishSiteRevenueShare(Long companyId, Long siteId) {
        try {
            if (companyId != null) TenantContext.setCurrentTenant(companyId);

            RevenueFilterRequest filter = RevenueFilterRequest.builder()
                    .siteId(siteId)
                    .days(30)
                    .page(0)
                    .size(10)
                    .build();

            PageResponse<SiteRevenueShareResponse> share = billingIntelligenceService.getSiteWiseRevenueShare(filter);

            BillingRealtimeEvent event = BillingRealtimeEvent.builder()
                    .section("SITE_REVENUE_SHARE")
                    .eventName("SITE_REVENUE_SHARE_UPDATED")
                    .timestamp(Instant.now().toString())
                    .companyId(companyId)
                    .siteId(siteId)
                    .data(share)
                    .build();

            billingWebSocketHandler.broadcastEvent(companyId, event);
        } catch (Exception e) {
            log.error("Error publishing real-time SITE_REVENUE_SHARE event", e);
        } finally {
            TenantContext.clear();
        }
    }

    public void publishHierarchyTree(Long companyId, Long siteId) {
        try {
            if (companyId != null) TenantContext.setCurrentTenant(companyId);

            HierarchyFilterRequest filter = HierarchyFilterRequest.builder()
                    .siteId(siteId)
                    .days(30)
                    .build();

            List<HierarchyTreeNodeResponse> tree = billingIntelligenceService.getHierarchyTree(filter);

            BillingRealtimeEvent event = BillingRealtimeEvent.builder()
                    .section("HIERARCHY_TREE")
                    .eventName("HIERARCHY_TREE_UPDATED")
                    .timestamp(Instant.now().toString())
                    .companyId(companyId)
                    .siteId(siteId)
                    .data(tree)
                    .build();

            billingWebSocketHandler.broadcastEvent(companyId, event);
        } catch (Exception e) {
            log.error("Error publishing real-time HIERARCHY_TREE event", e);
        } finally {
            TenantContext.clear();
        }
    }

    public void publishHierarchyDetails(Long companyId, Long siteId) {
        try {
            if (companyId != null) TenantContext.setCurrentTenant(companyId);

            HierarchyFilterRequest filter = HierarchyFilterRequest.builder()
                    .siteId(siteId)
                    .days(30)
                    .page(0)
                    .size(5)
                    .sortBy("revenue")
                    .sortOrder("desc")
                    .build();

            PageResponse<HierarchyDetailItemResponse> details = billingIntelligenceService.getHierarchyDetails(filter);

            BillingRealtimeEvent event = BillingRealtimeEvent.builder()
                    .section("HIERARCHY_DETAILS")
                    .eventName("HIERARCHY_DETAILS_UPDATED")
                    .timestamp(Instant.now().toString())
                    .companyId(companyId)
                    .siteId(siteId)
                    .data(details)
                    .build();

            billingWebSocketHandler.broadcastEvent(companyId, event);
        } catch (Exception e) {
            log.error("Error publishing real-time HIERARCHY_DETAILS event", e);
        } finally {
            TenantContext.clear();
        }
    }

    public void publishInitialSnapshotForSession(WebSocketSession session, Long companyId, Long siteId) {
        try {
            if (companyId != null) TenantContext.setCurrentTenant(companyId);

            Set<String> sections = billingWebSocketHandler.getSubscribedSections(session);

            if (sections.contains("REVENUE_SUMMARY")) {
                RevenueFilterRequest filter = RevenueFilterRequest.builder().siteId(siteId).days(30).page(0).size(10).build();
                RevenueIntelligenceSummaryResponse summary = billingIntelligenceService.getRevenueIntelligenceSummary(filter);
                billingWebSocketHandler.sendToSingleSession(session, BillingRealtimeEvent.builder()
                        .section("REVENUE_SUMMARY")
                        .eventName("BILLING_SUMMARY_UPDATED")
                        .timestamp(Instant.now().toString())
                        .companyId(companyId)
                        .siteId(siteId)
                        .data(summary)
                        .build());
            }

            if (sections.contains("SITE_REVENUE_SHARE")) {
                RevenueFilterRequest filter = RevenueFilterRequest.builder().siteId(siteId).days(30).page(0).size(10).build();
                PageResponse<SiteRevenueShareResponse> share = billingIntelligenceService.getSiteWiseRevenueShare(filter);
                billingWebSocketHandler.sendToSingleSession(session, BillingRealtimeEvent.builder()
                        .section("SITE_REVENUE_SHARE")
                        .eventName("SITE_REVENUE_SHARE_UPDATED")
                        .timestamp(Instant.now().toString())
                        .companyId(companyId)
                        .siteId(siteId)
                        .data(share)
                        .build());
            }

            if (sections.contains("HIERARCHY_TREE")) {
                HierarchyFilterRequest filter = HierarchyFilterRequest.builder().siteId(siteId).days(30).build();
                List<HierarchyTreeNodeResponse> tree = billingIntelligenceService.getHierarchyTree(filter);
                billingWebSocketHandler.sendToSingleSession(session, BillingRealtimeEvent.builder()
                        .section("HIERARCHY_TREE")
                        .eventName("HIERARCHY_TREE_UPDATED")
                        .timestamp(Instant.now().toString())
                        .companyId(companyId)
                        .siteId(siteId)
                        .data(tree)
                        .build());
            }

            if (sections.contains("HIERARCHY_DETAILS")) {
                HierarchyFilterRequest filter = HierarchyFilterRequest.builder().siteId(siteId).days(30).page(0).size(5).sortBy("revenue").sortOrder("desc").build();
                PageResponse<HierarchyDetailItemResponse> details = billingIntelligenceService.getHierarchyDetails(filter);
                billingWebSocketHandler.sendToSingleSession(session, BillingRealtimeEvent.builder()
                        .section("HIERARCHY_DETAILS")
                        .eventName("HIERARCHY_DETAILS_UPDATED")
                        .timestamp(Instant.now().toString())
                        .companyId(companyId)
                        .siteId(siteId)
                        .data(details)
                        .build());
            }
        } catch (Exception e) {
            log.error("Failed to push initial snapshot to session {}", session.getId(), e);
        } finally {
            TenantContext.clear();
        }
    }
}
