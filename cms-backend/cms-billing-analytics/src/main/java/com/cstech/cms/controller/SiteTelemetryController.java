package com.cstech.cms.controller;

import com.cstech.cms.dto.dashboard.EnergyKpiResponse;
import com.cstech.cms.dto.siteTelemetry.*;
import com.cstech.cms.request.SiteFilterRequest;
import com.cstech.cms.response.ApiResponse;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.response.ResponseMessage;
import com.cstech.cms.service.SiteTelemetryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/sites/telemetry")
@Tag(name = "Site Telemetry", description = "Site telemetry dashboard APIs")
@io.swagger.v3.oas.annotations.security.SecurityRequirement(name = "Bearer Authentication")
public class SiteTelemetryController {

    private final SiteTelemetryService siteTelemetryService;

    @GetMapping("/overview")
    @Operation(
            summary = "Get site telemetry overview",
            description = "Returns dashboard overview metrics including chargers, occupancy, faults, energy and revenue"
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Site telemetry overview fetched successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized", content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Forbidden", content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error", content = @Content(schema = @Schema(implementation = ApiResponse.class)))
    })
    public ResponseEntity<ApiResponse<SiteOverviewResponse>> getOverview() {

        SiteOverviewResponse response =
                siteTelemetryService.getOverview();

        return ResponseEntity.ok(ApiResponse.<SiteOverviewResponse>builder()
                        .status(Boolean.TRUE)
                        .message(List.of(new ResponseMessage("Site telemetry overview fetched successfully")))
                        .data(response)
                        .build()
        );
    }


    @PostMapping("/infrastructure")
    @Operation(
            summary = "Get site infrastructure telemetry",
            description = "Returns infrastructure metrics for all sites including chargers, uptime, occupancy, health and revenue with pagination and filtering"
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Site infrastructure fetched successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized", content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Forbidden", content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error", content = @Content(schema = @Schema(implementation = ApiResponse.class)))
    })
    public ResponseEntity<ApiResponse<PageResponse<SiteInfrastructureResponse>>>
    getInfrastructure(
            @Valid @RequestBody SiteFilterRequest request,
            @Parameter(description = "Page number (0-indexed)", example = "0")
            @RequestParam(required = false, defaultValue = "0") Integer page,
            @Parameter(description = "Number of records per page", example = "10")
            @RequestParam(required = false, defaultValue = "10") Integer size,
            @Parameter(description = "Field to sort by", example = "createdAt")
            @RequestParam(required = false, defaultValue = "createdAt") String sortBy,
            @Parameter(description = "Sort direction (ASC or DESC)", example = "DESC")
            @RequestParam(required = false, defaultValue = "DESC") String sortDirection,
            @Parameter(description = "Number of days for historical data (0 for today, 7, 15, 30). Note: Body field 'days' takes precedence.")
            @RequestParam(required = false) Integer days
    ) {

        Integer finalDays = request.getDays() != null ? request.getDays() : days;
        LocalDate finalStartDate = request.getStartDate();
        LocalDate finalEndDate = request.getEndDate();

        PageResponse<SiteInfrastructureResponse> response =
                siteTelemetryService.getInfrastructure(request, page, size, sortBy, sortDirection, finalDays, finalStartDate, finalEndDate);

        return ResponseEntity.ok(
                ApiResponse.<PageResponse<SiteInfrastructureResponse>>builder()
                        .status(Boolean.TRUE)
                        .message(List.of(new ResponseMessage("Site infrastructure fetched successfully")))
                        .data(response)
                        .build()
        );
    }

    @GetMapping("/health-ranking")
    @Operation(
            summary = "Get site health ranking",
            description = "Returns health ranking for sites based on charger operational state"
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Site health ranking fetched successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized", content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Forbidden", content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error", content = @Content(schema = @Schema(implementation = ApiResponse.class)))
    })
    public ResponseEntity<ApiResponse<List<SiteHealthRankingResponse>>>
    getHealthRanking() {
        List<SiteHealthRankingResponse> response =
                siteTelemetryService.getHealthRanking();
        return ResponseEntity.ok(
                ApiResponse.<List<SiteHealthRankingResponse>>builder()
                        .status(Boolean.TRUE)
                        .message(List.of(new ResponseMessage("Site health ranking fetched successfully")))
                        .data(response)
                        .build()
        );
    }

    @GetMapping("/distribution")
    @Operation(
            summary = "Get site charger distribution",
            description = "Returns charger geo-location distribution for map visualization"
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Site distribution fetched successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized", content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Forbidden", content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error", content = @Content(schema = @Schema(implementation = ApiResponse.class)))
    })
    public ResponseEntity<ApiResponse<List<SiteDistributionResponse>>>
    getDistribution() {
        List<SiteDistributionResponse> response = siteTelemetryService.getDistribution();
        return ResponseEntity.ok(ApiResponse.<List<SiteDistributionResponse>>builder()
                        .status(Boolean.TRUE)
                        .message(List.of(new ResponseMessage("Site distribution fetched successfully")))
                        .data(response)
                        .build()
        );
    }

    @GetMapping("/{siteId}/energy-trend")
    @Operation(
            summary = "Get site energy trend",
            description = "Returns energy consumption trend for a site"
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Energy trend fetched successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized", content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Forbidden", content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Site not found", content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error", content = @Content(schema = @Schema(implementation = ApiResponse.class)))
    })
    public ResponseEntity<ApiResponse<List<EnergyKpiResponse>>>
    getEnergyTrend(
            @Parameter(description = "Site ID")
            @PathVariable Long siteId,

            @Parameter(description = "Number of days")
            @RequestParam(defaultValue = "30")
            Integer days,
            @Parameter(description = "Start date (yyyy-MM-dd). Overrides days when used with endDate.")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "End date (yyyy-MM-dd). Overrides days when used with startDate.")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        List<EnergyKpiResponse> response = siteTelemetryService.getEnergyTrend(siteId, days, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.<List<EnergyKpiResponse>>builder()
                        .status(Boolean.TRUE)
                        .message(List.of(new ResponseMessage("Energy trend fetched successfully"))                        )
                        .data(response)
                        .build()
        );
    }

    @GetMapping("/health-degradation")
    @Operation(
            summary = "Get health degradation alerts",
            description = "Returns recent site health degradation events"
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Health degradation fetched successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized", content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Forbidden", content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error", content = @Content(schema = @Schema(implementation = ApiResponse.class)))
    })
    public ResponseEntity<ApiResponse<List<HealthDegradationResponse>>> getHealthDegradation() {
        List<HealthDegradationResponse> response = siteTelemetryService.getHealthDegradation();
        return ResponseEntity.ok(ApiResponse.<List<HealthDegradationResponse>>builder()
                        .status(Boolean.TRUE)
                        .message(List.of(new ResponseMessage("Health degradation fetched successfully")))
                        .data(response)
                        .build()
        );
    }

    @GetMapping("/{siteId}/health-trend")
    @Operation(
            summary = "Get site health trend",
            description = "Returns historical site health snapshots"
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Health trend fetched successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized", content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Forbidden", content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Site not found", content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error", content = @Content(schema = @Schema(implementation = ApiResponse.class)))
    })
    public ResponseEntity<ApiResponse<List<SiteHealthTrendResponse>>> getHealthTrend(
            @Parameter(description = "Site ID")
            @PathVariable Long siteId,
            @Parameter(description = "Number of days")
            @RequestParam(defaultValue = "7") Integer days,
            @Parameter(description = "Start date (yyyy-MM-dd). Overrides days when used with endDate.")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "End date (yyyy-MM-dd). Overrides days when used with startDate.")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        List<SiteHealthTrendResponse> response = siteTelemetryService.getHealthTrend(siteId, days, startDate, endDate);
        return ResponseEntity.ok(
                ApiResponse.<List<SiteHealthTrendResponse>>builder()
                        .status(Boolean.TRUE)
                        .message(List.of(new ResponseMessage("Health trend fetched successfully")))
                        .data(response)
                        .build()
        );
    }

    @GetMapping("/utilization")
    @Operation(
            summary = "Get historical charger utilization",
            description = "Returns average charger state distribution for a period (Today, 7, 15, 30 days)"
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Historical utilization fetched successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized", content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Forbidden", content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error", content = @Content(schema = @Schema(implementation = ApiResponse.class)))
    })
    public ResponseEntity<ApiResponse<SiteUtilizationResponse>> getUtilization(
            @Parameter(description = "Site ID (optional)")
            @RequestParam(required = false) Long siteId,
            @Parameter(description = "Number of days (0 for today, 7, 15, 30)")
            @RequestParam(defaultValue = "0") Integer days,
            @Parameter(description = "Start date (yyyy-MM-dd). Overrides days when used with endDate.")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "End date (yyyy-MM-dd). Overrides days when used with startDate.")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        SiteUtilizationResponse response = siteTelemetryService.getUtilization(siteId, days, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.<SiteUtilizationResponse>builder()
                .status(Boolean.TRUE)
                .message(List.of(new ResponseMessage("Historical utilization fetched successfully")))
                .data(response)
                .build()
        );
    }

    @GetMapping("/chargers")
    @Operation(
            summary = "Get detailed charger list by status",
            description = "Returns list of chargers with their connectors filtered by status (TOTAL, AVAILABLE, OCCUPIED, FAULTED, OFFLINE)"
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Charger details fetched successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized", content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Forbidden", content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error", content = @Content(schema = @Schema(implementation = ApiResponse.class)))
    })
    public ResponseEntity<ApiResponse<List<ChargerDetailsResponse>>> getChargerDetailsByStatus(
            @Parameter(description = "Charger status (TOTAL, AVAILABLE, OCCUPIED, FAULTED, OFFLINE)", example = "AVAILABLE")
            @RequestParam(defaultValue = "TOTAL") String status
    ) {
        List<ChargerDetailsResponse> response = siteTelemetryService.getChargerDetailsByStatus(status);
        return ResponseEntity.ok(ApiResponse.<List<ChargerDetailsResponse>>builder()
                .status(Boolean.TRUE)
                .message(List.of(new ResponseMessage("Charger details fetched successfully")))
                .data(response)
                .build()
        );
    }

    @GetMapping("/sites/chargers")
    @Operation(
            summary = "Get site-grouped detailed charger list by status",
            description = "Returns list of sites, each containing chargers with their connectors filtered by status"
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Site grouped charger details fetched successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized", content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Forbidden", content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error", content = @Content(schema = @Schema(implementation = ApiResponse.class)))
    })
    public ResponseEntity<ApiResponse<List<SiteChargerDetailsResponse>>> getSiteGroupedChargerDetails(
            @Parameter(description = "Charger status (TOTAL, AVAILABLE, OCCUPIED, FAULTED, OFFLINE)", example = "AVAILABLE")
            @RequestParam(defaultValue = "TOTAL") String status
    ) {
        List<SiteChargerDetailsResponse> response = siteTelemetryService.getSiteGroupedChargerDetails(status);
        return ResponseEntity.ok(ApiResponse.<List<SiteChargerDetailsResponse>>builder()
                .status(Boolean.TRUE)
                .message(List.of(new ResponseMessage("Site grouped charger details fetched successfully")))
                .data(response)
                .build()
        );
    }
}
