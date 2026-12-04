package com.cstech.cms.controller;

import com.cstech.cms.dto.charger.ChargerActivityResponse;
import com.cstech.cms.request.OcppMessageLogFilterRequest;
import com.cstech.cms.response.ApiResponse;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.response.ResponseMessage;
import com.cstech.cms.entity.OcppMessageLog;
import com.cstech.cms.service.OcppMessageLogQueryService;
import com.cstech.cms.service.SiteAccessService;
import io.swagger.v3.oas.annotations.Operation;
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
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/ocpp/logs")
@Tag(name = "OCPP Logs", description = "Endpoints for retrieving OCPP message communication logs")
public class OcppLogController {

    private final OcppMessageLogQueryService logService;
    private final SiteAccessService siteAccessService;

    public OcppLogController(OcppMessageLogQueryService logService, SiteAccessService siteAccessService) {
        this.logService = logService;
        this.siteAccessService = siteAccessService;
    }


    @Operation(
            summary = "Get logs by charger ID",
            description = "Retrieves all OCPP communication logs for a specific charger station."
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Logs fetched successfully",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400",
                    description = "Invalid charger ID",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404",
                    description = "Charger not found",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))
            )
    })
    @GetMapping("/charger/{chargerId}")
    public ResponseEntity<ApiResponse<List<OcppMessageLog>>> getLogsByCharger(
            @PathVariable String chargerId) {
        return ResponseEntity.ok(ApiResponse.<List<OcppMessageLog>>builder()
                .status(true)
                .data(logService.getLogsByCharger(chargerId))
                .message(List.of(new ResponseMessage(
                        String.format("Logs fetched successfully for charger %s", chargerId))))
                .build());
    }

    @Operation(
            summary = "Get logs by connector ID",
            description = "Retrieves OCPP communication logs for a specific connector on a charger station."
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Logs fetched successfully",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400",
                    description = "Invalid charger or connector ID",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404",
                    description = "Charger or connector not found",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))
            )
    })
    @GetMapping("/connector/{chargerId}/{connectorId}")
    public ResponseEntity<ApiResponse<List<OcppMessageLog>>> getLogsByConnector(
            @PathVariable String chargerId,
            @PathVariable Integer connectorId) {

        List<OcppMessageLog> ocppMessageLogList = logService.getLogsByConnector(chargerId, connectorId);
        return ResponseEntity.ok(ApiResponse.<List<OcppMessageLog>>builder()
                .status(true)
                .data(ocppMessageLogList)
                .message(List.of(new ResponseMessage(
                        String.format("Logs fetched successfully for charger %s and connector %d", chargerId, connectorId))))
                .build());
    }

    @Operation(
            summary = "Get logs by transaction ID",
            description = "Retrieves all OCPP communication logs associated with a specific charging transaction."
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Logs fetched successfully",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400",
                    description = "Invalid transaction ID",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404",
                    description = "Transaction not found",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))
            )
    })
    @GetMapping("/transaction/{transactionId}")
    public ResponseEntity<ApiResponse<List<OcppMessageLog>>> getLogsByTransaction(
            @PathVariable Integer transactionId) {

        List<OcppMessageLog> ocppMessageLogList = logService.getLogsByTransaction(transactionId);
        return ResponseEntity.ok(ApiResponse.<List<OcppMessageLog>>builder()
                .status(true)
                .data(ocppMessageLogList)
                .message(List.of(new ResponseMessage(
                        String.format("Logs fetched successfully for transaction ID %d", transactionId))))
                .build());
    }

    @Operation(
            summary = "Get logs by site",
            description = "Retrieves all OCPP communication logs associated with a specific site",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Site OCPP logs fetched successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Site not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/site/{siteId}")
    public ResponseEntity<ApiResponse<List<OcppMessageLog>>> getLogsBySite(@PathVariable Long siteId) {
        siteAccessService.validateAndSetCurrentSite(siteId);
        return ResponseEntity.ok(ApiResponse.<List<OcppMessageLog>>builder()
                .status(true)
                .data(logService.getLogsByCurrentSite())
                .message(List.of(new ResponseMessage("Site OCPP logs fetched successfully")))
                .build());
    }

    @Operation(
            summary = "Search OCPP logs",
            description = "Search for OCPP message logs with filters, sorting, and pagination",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Logs retrieved successfully",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400",
                    description = "Invalid search criteria",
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
                    description = "Access denied - insufficient permissions (ADMIN or MANAGER required)",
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
    public ResponseEntity<ApiResponse<PageResponse<ChargerActivityResponse>>> search(
            @RequestBody @Valid OcppMessageLogFilterRequest request) {
        return ResponseEntity.ok(ApiResponse.<PageResponse<ChargerActivityResponse>>builder()
                .status(true)
                .message(List.of(new ResponseMessage("OCPP logs retrieved successfully")))
                .data(logService.searchLogs(request))
                .build());
    }

    @Operation(
            summary = "Search OCPP logs by site",
            description = "Search for OCPP message logs associated with a specific site with filters, sorting, and pagination",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Site OCPP logs retrieved successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Invalid request"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Site not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @PostMapping("/site/{siteId}/search")
    public ResponseEntity<ApiResponse<PageResponse<ChargerActivityResponse>>> searchBySite(
            @PathVariable Long siteId,
            @RequestBody @Valid OcppMessageLogFilterRequest request) {
        siteAccessService.validateAndSetCurrentSite(siteId);
        return ResponseEntity.ok(ApiResponse.<PageResponse<ChargerActivityResponse>>builder()
                .status(true)
                .message(List.of(new ResponseMessage("Site OCPP logs retrieved successfully")))
                .data(logService.searchLogs(request))
                .build());
    }

    @Operation(
            summary = "Export OCPP logs to CSV",
            description = "Download a CSV file of OCPP logs matching the filter criteria",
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
            description = "Unauthorized - JWT token is missing or invalid",
            content = @Content(mediaType = "text/csv")
    ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403",
                    description = "Access denied - insufficient permissions (ADMIN or MANAGER required)",
                    content = @Content(mediaType = "text/csv")
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content(mediaType = "text/csv")
            )
    })
    @PostMapping(value = "/export", produces = "text/csv")
    public void export(@RequestBody @Valid OcppMessageLogFilterRequest request, HttpServletResponse response) throws IOException {
        logService.exportLogs(request, response);
    }

    @Operation(
            summary = "Export site OCPP logs to CSV",
            description = "Download a CSV file of OCPP logs for a specific site matching the filter criteria",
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
                    description = "Unauthorized - JWT token is missing or invalid",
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
                    description = "Internal server error",
                    content = @Content(mediaType = "text/csv")
            )
    })
    @PostMapping(value = "/site/{siteId}/export", produces = "text/csv")
    public void exportBySite(
            @PathVariable Long siteId,
            @RequestBody @Valid OcppMessageLogFilterRequest request,
            HttpServletResponse response) throws IOException {
        siteAccessService.validateAndSetCurrentSite(siteId);
        logService.exportLogs(request, response);
    }
}
