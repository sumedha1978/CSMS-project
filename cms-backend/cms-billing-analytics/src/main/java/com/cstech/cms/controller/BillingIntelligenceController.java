package com.cstech.cms.controller;

import com.cstech.cms.dto.billing.HierarchyDetailItemResponse;
import com.cstech.cms.dto.billing.HierarchyFilterRequest;
import com.cstech.cms.dto.billing.HierarchyTreeNodeResponse;
import com.cstech.cms.dto.billing.RevenueFilterRequest;
import com.cstech.cms.dto.billing.RevenueIntelligenceSummaryResponse;
import com.cstech.cms.dto.billing.SiteRevenueShareResponse;
import com.cstech.cms.response.ApiResponse;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.response.ResponseMessage;
import com.cstech.cms.service.BillingIntelligenceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/revenue-intelligence")
@Tag(name = "Billing Intelligence", description = "Endpoints for Billing & Revenue Intelligence analytics and hierarchy details")
@RequiredArgsConstructor
@SecurityRequirement(name = "Bearer Authentication")
public class BillingIntelligenceController {

    private final BillingIntelligenceService billingIntelligenceService;

    @Operation(
            summary = "Get Revenue Intelligence Summary & KPIs",
            description = "Retrieves top KPI cards (total revenue, energy, sessions, avg revenue/session with growth %), revenue summary counters, and top/lowest performers using JSON request body."
    )
    @PostMapping("/summary")
    public ResponseEntity<ApiResponse<RevenueIntelligenceSummaryResponse>> getSummary(
            @RequestBody(required = false) RevenueFilterRequest request) {

        if (request == null) {
            request = new RevenueFilterRequest();
        }

        RevenueIntelligenceSummaryResponse response = billingIntelligenceService.getRevenueIntelligenceSummary(request);

        return ResponseEntity.ok(ApiResponse.<RevenueIntelligenceSummaryResponse>builder()
                .status(true)
                .data(response)
                .message(List.of(new ResponseMessage("Revenue intelligence summary retrieved successfully")))
                .build());
    }

    @Operation(
            summary = "Get Site-wise Revenue Share",
            description = "Retrieves site-wise revenue share percentages and metrics with pagination and date range support using JSON request body."
    )
    @PostMapping("/site-revenue-share")
    public ResponseEntity<ApiResponse<PageResponse<SiteRevenueShareResponse>>> getSiteWiseRevenueShare(
            @RequestBody(required = false) RevenueFilterRequest request) {

        if (request == null) {
            request = new RevenueFilterRequest();
        }

        PageResponse<SiteRevenueShareResponse> response = billingIntelligenceService.getSiteWiseRevenueShare(request);

        return ResponseEntity.ok(ApiResponse.<PageResponse<SiteRevenueShareResponse>>builder()
                .status(true)
                .data(response)
                .message(List.of(new ResponseMessage("Site-wise revenue share retrieved successfully")))
                .build());
    }

    @Operation(
            summary = "Get Hierarchy Tree",
            description = "Retrieves nested hierarchy tree (State -> City/Location -> Site -> Charger -> Connector) with state, city, and search filters using JSON request body."
    )
    @PostMapping("/hierarchy/tree")
    public ResponseEntity<ApiResponse<List<HierarchyTreeNodeResponse>>> getHierarchyTree(
            @RequestBody(required = false) HierarchyFilterRequest request) {

        if (request == null) {
            request = new HierarchyFilterRequest();
        }

        List<HierarchyTreeNodeResponse> response = billingIntelligenceService.getHierarchyTree(request);

        return ResponseEntity.ok(ApiResponse.<List<HierarchyTreeNodeResponse>>builder()
                .status(true)
                .data(response)
                .message(List.of(new ResponseMessage("Hierarchy tree retrieved successfully")))
                .build());
    }

    @Operation(
            summary = "Get Hierarchy Details Table",
            description = "Retrieves paginated tabular metrics (Level, Name, State, City, Revenue, Energy, Sessions, Avg Revenue, Growth %, Chargers, Connectors) for selected hierarchy elements using JSON request body."
    )
    @PostMapping("/hierarchy/details")
    public ResponseEntity<ApiResponse<PageResponse<HierarchyDetailItemResponse>>> getHierarchyDetails(
            @RequestBody(required = false) HierarchyFilterRequest request) {

        if (request == null) {
            request = new HierarchyFilterRequest();
        }

        PageResponse<HierarchyDetailItemResponse> response = billingIntelligenceService.getHierarchyDetails(request);

        return ResponseEntity.ok(ApiResponse.<PageResponse<HierarchyDetailItemResponse>>builder()
                .status(true)
                .data(response)
                .message(List.of(new ResponseMessage("Hierarchy details retrieved successfully")))
                .build());
    }
}
