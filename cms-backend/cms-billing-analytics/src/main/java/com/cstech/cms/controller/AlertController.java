package com.cstech.cms.controller;

import com.cstech.cms.constants.ResponseConstant;
import com.cstech.cms.request.AlertFilterRequest;
import com.cstech.cms.response.AlertResponse;
import com.cstech.cms.response.ApiResponse;
import com.cstech.cms.response.CompanyAlertSummaryResponse;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.response.ResponseMessage;
import com.cstech.cms.response.SiteAlertSummaryResponse;
import com.cstech.cms.service.AlertService;
import com.cstech.cms.service.impl.AlertSummaryServiceImpl;
import com.cstech.cms.service.SiteAccessService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/alerts")
@Tag(name = "Alert Management", description = "Endpoints for retrieving and resolving system alerts")
public class AlertController {

    private final AlertService alertService;
    private final SiteAccessService siteAccessService;
    private final AlertSummaryServiceImpl alertSummaryService;

    public AlertController(AlertService alertService, SiteAccessService siteAccessService, AlertSummaryServiceImpl alertSummaryService) {
        this.alertService = alertService;
        this.siteAccessService = siteAccessService;
        this.alertSummaryService = alertSummaryService;
    }

    @Operation(
            summary = "Get alert summary for a site",
            description = "Retrieve summary counts (Critical, Warning, Resolved, Active) along with status per charger for a specific site",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Site alert summary retrieved successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Site not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/summary/site/{siteId}")
    public ResponseEntity<ApiResponse<SiteAlertSummaryResponse>> getAlertSummaryBySite(@PathVariable Long siteId) {
        siteAccessService.validateAndSetCurrentSite(siteId);
        SiteAlertSummaryResponse summary = alertSummaryService.getSummaryBySite(siteId);
        return ResponseEntity.ok(ApiResponse.<SiteAlertSummaryResponse>builder()
                .status(Boolean.TRUE)
                .message(List.of(new ResponseMessage("Site alert summary retrieved successfully")))
                .data(summary)
                .build());
    }

    @Operation(
            summary = "Get overall alert summary for the company",
            description = "Retrieve summary counts (Critical, Warning, Resolved, Active) across all sites for the current company",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Company alert summary retrieved successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/summary/company")
    public ResponseEntity<ApiResponse<CompanyAlertSummaryResponse>> getAlertSummaryByCompany() {
        CompanyAlertSummaryResponse summary = alertSummaryService.getSummaryByCompany();
        return ResponseEntity.ok(ApiResponse.<CompanyAlertSummaryResponse>builder()
                .status(Boolean.TRUE)
                .message(List.of(new ResponseMessage("Company alert summary retrieved successfully")))
                .data(summary)
                .build());
    }

    @Operation(
            summary = "Get all Active alerts",
            description = "Retrieve a list of all alerts with active status",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Active alerts retrieved successfully",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401",
                    description = "Unauthorized - JWT token is missing or invalid",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403",
                    description = "Access denied - insufficient permissions (ADMIN, MANAGER, or ENGINEER required)",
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
    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<AlertResponse>>> getActiveAlerts() {

        return ResponseEntity.ok(ApiResponse.<List<AlertResponse>>builder()
                .status(Boolean.TRUE)
                .data(alertService.activeAlerts()).message(List.of(new ResponseMessage(ResponseConstant.ACTIVE_ALERTS)))
                .message(List.of(new ResponseMessage("Active alerts retrieved successfully")))
                .build());
    }

    @Operation(
            summary = "Get all resolved alerts",
            description = "Retrieve all alerts that have been resolved",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Resolved alerts retrieved successfully",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401",
                    description = "Unauthorized - JWT token is missing or invalid",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403",
                    description = "Access denied - insufficient permissions (ADMIN, MANAGER, or ENGINEER required)",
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
    @GetMapping("/resolved")
    public ResponseEntity<ApiResponse<List<AlertResponse>>> getResolvedAlerts() {

        return ResponseEntity.ok(ApiResponse.<List<AlertResponse>>builder()
                .status(Boolean.TRUE)
                .message(List.of(new ResponseMessage(ResponseConstant.RESOLVED_ALERTS)))
                .data(alertService.resolvedAlerts())
                .build());
    }

    @Operation(
            summary = "Get all alerts",
            description = "Retrieve all alerts including both resolved and unresolved alerts",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Alerts retrieved successfully",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401",
                    description = "Unauthorized - JWT token is missing or invalid",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403",
                    description = "Access denied - insufficient permissions (ADMIN, MANAGER, or ENGINEER required)",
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
    @GetMapping("/all")
    public ResponseEntity<ApiResponse<List<AlertResponse>>> getAllAlerts() {

        return ResponseEntity.ok(ApiResponse.<List<AlertResponse>>builder()
                .status(Boolean.TRUE)
                .message(List.of(new ResponseMessage(ResponseConstant.ALL_ALERTS)))
                .data(alertService.allAlerts())
                .build());
    }

    @Operation(
            summary = "Get all alerts by site",
            description = "Retrieve all alerts associated with a specific site",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Site alerts retrieved successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Site not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/site/{siteId}/all")
    public ResponseEntity<ApiResponse<List<AlertResponse>>> getAllAlertsBySite(@PathVariable Long siteId) {
        siteAccessService.validateAndSetCurrentSite(siteId);
        return ResponseEntity.ok(ApiResponse.<List<AlertResponse>>builder()
                .status(Boolean.TRUE)
                .message(List.of(new ResponseMessage("Site alerts retrieved successfully")))
                .data(alertService.allAlerts())
                .build());
    }

    @Operation(
            summary = "Get active alerts by site",
            description = "Retrieve active alerts associated with a specific site",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Site active alerts retrieved successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Site not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/site/{siteId}/active")
    public ResponseEntity<ApiResponse<List<AlertResponse>>> getActiveAlertsBySite(@PathVariable Long siteId) {
        siteAccessService.validateAndSetCurrentSite(siteId);
        return ResponseEntity.ok(ApiResponse.<List<AlertResponse>>builder()
                .status(Boolean.TRUE)
                .message(List.of(new ResponseMessage("Site active alerts retrieved successfully")))
                .data(alertService.activeAlerts())
                .build());
    }

    @Operation(
            summary = "Get resolved alerts by site",
            description = "Retrieve resolved alerts associated with a specific site",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Site resolved alerts retrieved successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Site not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/site/{siteId}/resolved")
    public ResponseEntity<ApiResponse<List<AlertResponse>>> getResolvedAlertsBySite(@PathVariable Long siteId) {
        siteAccessService.validateAndSetCurrentSite(siteId);
        return ResponseEntity.ok(ApiResponse.<List<AlertResponse>>builder()
                .status(Boolean.TRUE)
                .message(List.of(new ResponseMessage("Site resolved alerts retrieved successfully")))
                .data(alertService.resolvedAlerts())
                .build());
    }

    @Operation(
            summary = "Get alerts by Charger ID",
            description = "Retrieve all alerts associated with a specific charger",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Alerts retrieved successfully",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400",
                    description = "Invalid charger ID",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401",
                    description = "Unauthorized",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403",
                    description = "Access denied",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404",
                    description = "Charger not found",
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
    @GetMapping("/charger/{chargerId}")
    public ResponseEntity<ApiResponse<List<AlertResponse>>> getAlertsByCharger(
            @Parameter(description = "Unique charger identifier", example = "CHARGER-001", required = true)
            @PathVariable String chargerId) {
        return ResponseEntity.ok(ApiResponse.<List<AlertResponse>>builder()
                .status(Boolean.TRUE)
                .data(alertService.chargerAlerts(chargerId))
                .message(List.of(new ResponseMessage("Charger active alerts retrieved successfully")))
                .build());
    }

    @Operation(
            summary = "Search resolved alerts by Charger ID",
            description = "Search and paginate resolved alerts for a specific charger. The charger ID and resolved status are enforced by the API.",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Resolved charger alerts retrieved successfully",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400",
                    description = "Invalid charger ID or search request",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401",
                    description = "Unauthorized",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403",
                    description = "Access denied - insufficient permissions",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404",
                    description = "Charger not found",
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
    @PostMapping("/charger/{chargerId}/resolved/search")
    public ResponseEntity<ApiResponse<PageResponse<AlertResponse>>> searchResolvedAlertsByCharger(
            @Parameter(description = "Unique charger identifier", example = "CHARGER_001", required = true)
            @PathVariable String chargerId,
            @RequestBody @Valid AlertFilterRequest request) {
        PageResponse<AlertResponse> response = alertService.searchResolvedChargerAlerts(chargerId, request);

        return ResponseEntity.ok(ApiResponse.<PageResponse<AlertResponse>>builder()
                .status(Boolean.TRUE)
                .message(List.of(new ResponseMessage(ResponseConstant.CHARGER_RESOLVED_ALERTS)))
                .data(response)
                .build());
    }

    @Operation(
            summary = "Resolve an alert",
            description = "Mark an alert as resolved with an optional reason",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Alert resolved successfully",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400",
                    description = "Invalid alert ID or request parameter",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401",
                    description = "Unauthorized",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403",
                    description = "Access denied - insufficient permissions",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404",
                    description = "Alert not found",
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
    @PostMapping("/{alertId}/resolve")
    public ResponseEntity<ApiResponse<Void>> resolveAlert(
            @Parameter(description = "Alert identifier", example = "1", required = true)
            @PathVariable Long alertId,
            @Parameter(description = "Reason for resolving the alert", example = "Charger restarted successfully")
            @RequestParam(required = false) String reason
    ) {
        alertService.resolve(alertId, reason);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .status(Boolean.TRUE)
                .message(List.of(new ResponseMessage(ResponseConstant.ALERT_RESOLVED + " with id " + alertId)))
                .build());
    }



    @Operation(
            summary = "Search alert",
            description = "Search for alerts based on various criteria such as date range, severity, status, and charger ID",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Retrieve Alert successfully",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400",
                    description = "Invalid search request",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401",
                    description = "Unauthorized",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403",
                    description = "Access denied - insufficient permissions",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404",
                    description = "Keyword not found",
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
    @PostMapping("/search")
    public ResponseEntity<ApiResponse<PageResponse<AlertResponse>>> searchAlerts(
            @RequestBody @Valid AlertFilterRequest request) {

        PageResponse<AlertResponse> response = alertService.searchAlerts(request);

        return ResponseEntity.ok(
                ApiResponse.<PageResponse<AlertResponse>>builder()
                        .status(true)
                        .message(List.of(new ResponseMessage("Alerts retrieved successfully")))
                        .data(response)
                        .build()
        );
    }

    @Operation(
            summary = "Search alerts by site",
            description = "Search for alerts associated with a specific site based on various criteria",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Site alerts retrieved successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Invalid request"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Site not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @PostMapping("/site/{siteId}/search")
    public ResponseEntity<ApiResponse<PageResponse<AlertResponse>>> searchAlertsBySite(
            @PathVariable Long siteId,
            @RequestBody @Valid AlertFilterRequest request) {
        siteAccessService.validateAndSetCurrentSite(siteId);
        return ResponseEntity.ok(
                ApiResponse.<PageResponse<AlertResponse>>builder()
                        .status(true)
                        .message(List.of(new ResponseMessage("Site alerts retrieved successfully")))
                        .data(alertService.searchAlerts(request))
                        .build()
        );
    }


    @Operation(
            summary = "Resolve all Alert By charger Id",
            description = "Mark all unresolved alerts for a charger as resolved with an optional reason",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Charger alerts resolved successfully",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400",
                    description = "Invalid charger ID",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401",
                    description = "Unauthorized",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403",
                    description = "Access denied - insufficient permissions",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404",
                    description = "Charger not found",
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
    @PostMapping("/charger/{chargerId}/resolve-all")
    public ResponseEntity<ApiResponse<Integer>> resolveAllByCharger(
            @Parameter(description = "Unique charger identifier", example = "CHARGER-001", required = true)
            @PathVariable String chargerId,
            @Parameter(description = "Reason to apply to every resolved alert", example = "Bulk resolve")
            @RequestParam(required = false, defaultValue = "Bulk resolve") String reason
    ) {
        int resolvedCount = alertService.autoResolveForCharger(chargerId, reason);
        return ResponseEntity.ok(ApiResponse.<Integer>builder()
                .status(Boolean.TRUE)
                .message(List.of(new ResponseMessage(ResponseConstant.CHARGER_ALERTS_RESOLVED)))
                .data(resolvedCount)
                .build());
    }

    @Operation(
            summary = "Export alerts to CSV",
            description = "Download a CSV file of alerts matching the filter criteria",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "CSV file generated successfully",
                    content = @Content(mediaType = "text/csv")
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401",
                    description = "Unauthorized",
                    content = @Content(mediaType = "text/csv")
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal Server Error"
            )
    })
    @PostMapping(value = "/export", produces = "text/csv")
    public void exportAlerts(@RequestBody @Valid AlertFilterRequest request, HttpServletResponse response) throws IOException {
        alertService.exportAlerts(request, response);
    }

    @Operation(
            summary = "Export site alerts to CSV",
            description = "Download a CSV file of alerts for a specific site matching the filter criteria",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "CSV file generated successfully",
                    content = @Content(mediaType = "text/csv")
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401",
                    description = "Unauthorized",
                    content = @Content(mediaType = "text/csv")
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403",
                    description = "Access denied - invalid site access",
                    content = @Content(mediaType = "text/csv")
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404",
                    description = "Site not found",
                    content = @Content(mediaType = "text/csv")
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal Server Error"
            )
    })
    @PostMapping(value = "/site/{siteId}/export", produces = "text/csv")
    public void exportAlertsBySite(
            @PathVariable Long siteId,
            @RequestBody @Valid AlertFilterRequest request,
            HttpServletResponse response) throws IOException {
        siteAccessService.validateAndSetCurrentSite(siteId);
        alertService.exportAlerts(request, response);
    }
}
