package com.cstech.cms.controller;

import com.cstech.cms.dto.connector.ConnectorStatusResponse;
import com.cstech.cms.dto.error.ErrorResponse;
import com.cstech.cms.response.ApiResponse;
import com.cstech.cms.response.ResponseMessage;
import com.cstech.cms.service.ChargerService;
import com.cstech.cms.service.ConnectorStatusService;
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
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/connectors")
@RequiredArgsConstructor
@Tag(name = "Connector Management", description = "Endpoints for retrieving connector status and information")
public class ConnectorController {

    private final ConnectorStatusService connectorStatusService;
    private final ChargerService chargerService;
    private final SiteAccessService siteAccessService;

    @Operation(
            summary = "Get active connectors",
            description = "Retrieve a list of all connectors that are currently active (not Available, Unavailable, or Faulted)",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Active connectors retrieved successfully",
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
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            )
    })
    @GetMapping("/active-connectors")
    public ResponseEntity<ApiResponse<List<ConnectorStatusResponse>>> getActiveConnectorStatuses() {
        List<ConnectorStatusResponse> connectorList = connectorStatusService.getActiveConnectors();
        return ResponseEntity.ok(ApiResponse.<List<ConnectorStatusResponse>>builder()
                .data(connectorList)
                .status(Boolean.TRUE)
                .message(List.of(new ResponseMessage("Active connectors retrieved successfully")))
                .build());
    }

    @Operation(
            summary = "Get active connectors by site",
            description = "Retrieve a list of all active connectors associated with a specific site",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Site active connectors retrieved successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Site not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/site/{siteId}/active")
    public ResponseEntity<ApiResponse<List<ConnectorStatusResponse>>> getActiveConnectorsBySite(@PathVariable Long siteId) {
        siteAccessService.validateAndSetCurrentSite(siteId);
        List<ConnectorStatusResponse> connectorList = connectorStatusService.getActiveConnectors();
        return ResponseEntity.ok(ApiResponse.<List<ConnectorStatusResponse>>builder()
                .data(connectorList)
                .message(List.of(new ResponseMessage("Site active connectors retrieved successfully")))
                .status(Boolean.TRUE)
                .build());
    }

    @Operation(
            summary = "Get all connector statuses",
            description = "Retrieve the status of all connectors in the system",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "All connector statuses retrieved successfully",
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
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            )
    })
    @GetMapping("/status")
    public ResponseEntity<ApiResponse<List<ConnectorStatusResponse>>> getAllConnectorStatuses() {
        List<ConnectorStatusResponse> connectorList = connectorStatusService.getAllConnectorStatuses();
        return ResponseEntity.ok(ApiResponse.<List<ConnectorStatusResponse>>builder()
                .data(connectorList)
                .status(Boolean.TRUE)
                .message(List.of(new ResponseMessage("All connector statuses retrieved successfully")))
                .build());
    }

    @Operation(
            summary = "Get all connector statuses by site",
            description = "Retrieve the status of all connectors associated with a specific site",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Site connector statuses retrieved successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Site not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/site/{siteId}/status")
    public ResponseEntity<ApiResponse<List<ConnectorStatusResponse>>> getAllConnectorStatusesBySite(@PathVariable Long siteId) {
        siteAccessService.validateAndSetCurrentSite(siteId);
        List<ConnectorStatusResponse> connectorList = connectorStatusService.getAllConnectorStatuses();
        return ResponseEntity.ok(ApiResponse.<List<ConnectorStatusResponse>>builder()
                .data(connectorList)
                .message(List.of(new ResponseMessage("Site connector statuses retrieved successfully")))
                .status(Boolean.TRUE)
                .build());
    }

    @Operation(
            summary = "Get connectors by charger ID",
            description = "Retrieve the status of all connectors for a specific charger",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Connectors for the specified charger retrieved successfully",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400",
                    description = "Invalid request parameter",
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
    @GetMapping("/status/{chargerId}")
    public ResponseEntity<ApiResponse<List<ConnectorStatusResponse>>> getByChargerId(@PathVariable String chargerId) {
        chargerService.getById(chargerId);
        List<ConnectorStatusResponse> connectorList = connectorStatusService.getConnectorsByChargerId(chargerId);
        return ResponseEntity.ok(ApiResponse.<List<ConnectorStatusResponse>>builder()
                .data(connectorList)
                .status(Boolean.TRUE)
                .message(List.of(new ResponseMessage("Connectors for the specified charger retrieved successfully")))
                .build());
    }
}
