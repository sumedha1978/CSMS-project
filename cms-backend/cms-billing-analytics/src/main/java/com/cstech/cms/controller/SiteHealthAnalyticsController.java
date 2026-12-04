package com.cstech.cms.controller;

import com.cstech.cms.dto.analytics.HealthCardsResponse;
import com.cstech.cms.dto.analytics.HealthOverviewResponse;
import com.cstech.cms.dto.analytics.SiteAlertsSummaryResponse;
import com.cstech.cms.dto.analytics.SiteUtilizationHeatmapResponse;
import com.cstech.cms.dto.analytics.TopIssueResponse;
import com.cstech.cms.response.ApiResponse;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.response.ResponseMessage;
import com.cstech.cms.service.AnalyticsService;
import com.cstech.cms.service.SiteAccessService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/analytics")
@Tag(name = "Site Health Analytics", description = "Endpoints for site health and revenue analytics")
@RequiredArgsConstructor
@SecurityRequirement(name = "Bearer Authentication")
public class SiteHealthAnalyticsController {

    private final AnalyticsService analyticsService;
    private final SiteAccessService siteAccessService;

    @Operation(summary = "Get health analytics cards")
    @GetMapping("/health-cards")
    public ResponseEntity<ApiResponse<HealthCardsResponse>> getHealthCards(
            @RequestParam(required = false) Long siteId,
            @RequestParam(defaultValue = "30") Integer days,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        if (siteId != null) siteAccessService.validateAndSetCurrentSite(siteId);
        HealthCardsResponse data = analyticsService.getHealthCards(siteId, days, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.<HealthCardsResponse>builder()
                .data(data)
                .status(true)
                .message(List.of(new ResponseMessage("Health analytics cards retrieved successfully")))
                .build());
    }

    @Operation(summary = "Get health overview cards")
    @GetMapping("/health-overview")
    public ResponseEntity<ApiResponse<HealthOverviewResponse>> getHealthOverview(
            @RequestParam(required = false) Long siteId,
            @RequestParam(defaultValue = "30") Integer days,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        if (siteId != null) siteAccessService.validateAndSetCurrentSite(siteId);
        HealthOverviewResponse data = analyticsService.getHealthOverview(siteId, days, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.<HealthOverviewResponse>builder()
                .data(data)
                .status(true)
                .message(List.of(new ResponseMessage("Health overview retrieved successfully")))
                .build());
    }
    @Operation(summary = "Get site health trends")
    @GetMapping("/health-trend")
    public ResponseEntity<ApiResponse<List<?>>> getHealthTrend(
            @RequestParam(required = false) Long siteId,
            @RequestParam(defaultValue = "30") Integer days,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) String timezone) {
        if (siteId != null) siteAccessService.validateAndSetCurrentSite(siteId);
        List<?> data = analyticsService.getHealthTrend(siteId, days, startDate, endDate, timezone);
        return ResponseEntity.ok(ApiResponse.<List<?>>builder()
                .data(data)
                .status(true)
                .message(List.of(new ResponseMessage("Site health trends retrieved successfully")))
                .build());
    }

    @Operation(summary = "Get top issues affected by sites")
    @GetMapping("/top-issues")
    public ResponseEntity<ApiResponse<PageResponse<TopIssueResponse>>> getTopIssues(
            @RequestParam(required = false) Long siteId,
            @RequestParam(defaultValue = "30") Integer days,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        if (siteId != null) siteAccessService.validateAndSetCurrentSite(siteId);
        PageResponse<TopIssueResponse> data = analyticsService.getTopIssues(siteId, days, startDate, endDate, search, page, size);
        return ResponseEntity.ok(ApiResponse.<PageResponse<TopIssueResponse>>builder()
                .data(data)
                .status(true)
                .message(List.of(new ResponseMessage("Top issues retrieved successfully")))
                .build());
    }

    @Operation(summary = "Get health vs revenue graph data")
    @GetMapping("/health-vs-revenue")
    public ResponseEntity<ApiResponse<List<?>>> getHealthVsRevenue(
            @RequestParam(required = false) Long siteId,
            @RequestParam(defaultValue = "30") Integer days,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) String timezone) {
        if (siteId != null) siteAccessService.validateAndSetCurrentSite(siteId);
        List<?> data = analyticsService.getHealthVsRevenue(siteId, days, startDate, endDate, timezone);
        return ResponseEntity.ok(ApiResponse.<List<?>>builder()
                .data(data)
                .status(true)
                .message(List.of(new ResponseMessage("Health vs revenue graph data retrieved successfully")))
                .build());
    }

    @Operation(summary = "Get utilization heatmap")
    @GetMapping("/utilization-heatmap")
    public ResponseEntity<ApiResponse<List<SiteUtilizationHeatmapResponse>>> getUtilizationHeatmap(
            @RequestParam(required = false) Long siteId,
            @RequestParam(defaultValue = "30") Integer days,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) String timezone) {
        if (siteId != null) siteAccessService.validateAndSetCurrentSite(siteId);
        List<SiteUtilizationHeatmapResponse> data = analyticsService.getUtilizationHeatmap(siteId, days, startDate, endDate, timezone);
        return ResponseEntity.ok(ApiResponse.<List<SiteUtilizationHeatmapResponse>>builder()
                .data(data)
                .status(true)
                .message(List.of(new ResponseMessage("Utilization heatmap retrieved successfully")))
                .build());
    }

    @Operation(summary = "Get alerts summary for all sites in the company")
    @GetMapping("/sites-alerts-summary")
    public ResponseEntity<ApiResponse<List<SiteAlertsSummaryResponse>>> getSitesAlertsSummary() {
        List<SiteAlertsSummaryResponse> data = analyticsService.getSitesAlertsSummary();
        return ResponseEntity.ok(ApiResponse.<List<SiteAlertsSummaryResponse>>builder()
                .data(data)
                .status(true)
                .message(List.of(new ResponseMessage("Sites alerts summary retrieved successfully")))
                .build());
    }
}
