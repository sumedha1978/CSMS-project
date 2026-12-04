package com.cstech.cms.controller;

import com.cstech.cms.dto.dashboard.EnergyKpiResponse;
import com.cstech.cms.response.ApiResponse;
import com.cstech.cms.response.ResponseMessage;
import com.cstech.cms.service.KpiService;
import com.cstech.cms.service.SiteAccessService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Parameter;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/kpi")
@Tag(name = "KPI Management", description = "Endpoints for retrieving system KPIs and analytics")
@RequiredArgsConstructor
public class KpiController {

    private final KpiService kpiService;
    private final SiteAccessService siteAccessService;

    @Operation(
            summary = "Get aggregated energy consumption for a period of time",
            description = "Retrieves daily energy consumption KPI data for the specified number of days or date range, aggregated across all chargers. " +
                    "Use 'days' parameter (0, 7, 15, 30) for relative dates, or 'startDate' and 'endDate' for specific date ranges."
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Successfully retrieved energy consumption KPI data",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400",
                    description = "Invalid request parameters",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            )
    })
    @GetMapping("/energy-consumption")
    public ResponseEntity<ApiResponse<List<?>>> getEnergyConsumptionKpi(
            @Parameter(description = "Number of days for historical data (0 for today, 7, 15, 30). Ignored if startDate and endDate are provided.", example = "7")
            @RequestParam(defaultValue = "0") int days,
            @Parameter(description = "Start date for historical data range (yyyy-MM-dd). Overrides days when used with endDate.", example = "2026-07-01")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "End date for historical data range (yyyy-MM-dd). Overrides days when used with startDate.", example = "2026-07-10")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) String timezone) {
        
        List<?> data;
        if (startDate != null && endDate != null) {
            data = kpiService.getEnergyConsumptionKpi(startDate, endDate, timezone);
        } else {
            data = kpiService.getEnergyConsumptionKpi(days, timezone);
        }
        
        ApiResponse<List<?>> response = ApiResponse.<List<?>>builder()
                .data(data)
                .message(List.of(ResponseMessage.builder()
                        .message("Energy consumption KPI data retrieved successfully")
                        .build()))
                .status(true)
                .build();
        return ResponseEntity.ok(response);
    }

    @Operation(
            summary = "Get aggregated energy consumption for a site",
            description = "Retrieves daily energy consumption KPI data for the specified number of days or date range for a specific site. " +
                    "If days=0, returns hourly data for today. Use 'days' parameter (0, 7, 15, 30) for relative dates, or 'startDate' and 'endDate' for specific date ranges.",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Site energy consumption KPI data retrieved successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Invalid request parameters"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Site not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/site/{siteId}/energy-consumption")
    public ResponseEntity<ApiResponse<List<?>>> getEnergyConsumptionKpiBySite(
            @org.springframework.web.bind.annotation.PathVariable Long siteId,
            @Parameter(description = "Number of days for historical data (0 for today, 7, 15, 30). Ignored if startDate and endDate are provided.", example = "7")
            @RequestParam(defaultValue = "0") int days,
            @Parameter(description = "Start date for historical data range (yyyy-MM-dd). Overrides days when used with endDate.", example = "2026-07-01")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "End date for historical data range (yyyy-MM-dd). Overrides days when used with startDate.", example = "2026-07-10")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) String timezone) {
        siteAccessService.validateAndSetCurrentSite(siteId);
        
        List<?> data;
        if (startDate != null && endDate != null) {
            data = kpiService.getEnergyConsumptionKpiBySite(siteId, startDate, endDate, timezone);
        } else {
            data = kpiService.getEnergyConsumptionKpiBySite(siteId, days, timezone);
        }
        
        ApiResponse<List<?>> response = ApiResponse.<List<?>>builder()
                .data(data)
                .message(List.of(ResponseMessage.builder()
                        .message("Site energy consumption KPI data retrieved successfully")
                        .build()))
                .status(true)
                .build();
        return ResponseEntity.ok(response);
    }

    @Operation(
            summary = "Get aggregated energy consumption forecast",
            description = "Retrieves forecasted daily energy consumption for the next X days or within a date range. " +
                    "If days=0, returns hourly forecast for today. Use 'days' parameter for relative forecast, or 'startDate' and 'endDate' for specific date ranges."
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Successfully retrieved energy consumption forecast")
    })
    @GetMapping("/energy-forecast")
    public ResponseEntity<ApiResponse<List<?>>> getEnergyForecast(
            @Parameter(description = "Number of days for forecast (0 for today hourly, default 7). Ignored if startDate and endDate are provided.", example = "7")
            @RequestParam(defaultValue = "7") int days,
            @Parameter(description = "Start date for forecast range (yyyy-MM-dd). Must use with endDate.", example = "2026-07-11")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "End date for forecast range (yyyy-MM-dd). Must use with startDate.", example = "2026-07-20")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) String timezone) {
        
        List<?> data;
        if (startDate != null && endDate != null) {
            data = kpiService.getEnergyForecast(startDate, endDate, timezone);
        } else {
            data = kpiService.getEnergyForecast(days, timezone);
        }
        
        ApiResponse<List<?>> response = ApiResponse.<List<?>>builder()
                .data(data)
                .message(List.of(ResponseMessage.builder()
                        .message("Energy consumption forecast retrieved successfully")
                        .build()))
                .status(true)
                .build();
        return ResponseEntity.ok(response);
    }

    @Operation(
            summary = "Get energy consumption forecast for a site",
            description = "Retrieves forecasted daily energy consumption for the next X days or within a date range for a specific site. " +
                    "If days=0, returns hourly forecast for today. Use 'days' parameter for relative forecast, or 'startDate' and 'endDate' for specific date ranges.",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Site energy consumption forecast retrieved successfully")
    })
    @GetMapping("/site/{siteId}/energy-forecast")
    public ResponseEntity<ApiResponse<List<?>>> getEnergyForecastBySite(
            @org.springframework.web.bind.annotation.PathVariable Long siteId,
            @Parameter(description = "Number of days for forecast (0 for today hourly, default 7). Ignored if startDate and endDate are provided.", example = "7")
            @RequestParam(defaultValue = "7") int days,
            @Parameter(description = "Start date for forecast range (yyyy-MM-dd). Must use with endDate.", example = "2026-07-11")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "End date for forecast range (yyyy-MM-dd). Must use with startDate.", example = "2026-07-20")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) String timezone) {
        siteAccessService.validateAndSetCurrentSite(siteId);
        
        List<?> data;
        if (startDate != null && endDate != null) {
            data = kpiService.getEnergyForecastBySite(siteId, startDate, endDate, timezone);
        } else {
            data = kpiService.getEnergyForecastBySite(siteId, days, timezone);
        }
        
        ApiResponse<List<?>> response = ApiResponse.<List<?>>builder()
                .data(data)
                .message(List.of(ResponseMessage.builder()
                        .message("Site energy consumption forecast retrieved successfully")
                        .build()))
                .status(true)
                .build();
        return ResponseEntity.ok(response);
    }

}
