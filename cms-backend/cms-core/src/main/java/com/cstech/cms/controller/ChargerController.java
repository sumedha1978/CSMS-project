package com.cstech.cms.controller;

import com.cstech.cms.dto.charger.ChargerCreateRequest;
import com.cstech.cms.dto.charger.ChargerFullStatusResponse;
import com.cstech.cms.dto.charger.ChargerResponse;
import com.cstech.cms.dto.charger.ChargerSearchResponse;
import com.cstech.cms.dto.charger.ChargerUpdateRequest;
import com.cstech.cms.request.ChargerFilterRequest;
import com.cstech.cms.dto.error.ErrorResponse;
import com.cstech.cms.response.ApiResponse;
import com.cstech.cms.response.ChargerRegisterResponse;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.response.ResponseMessage;
import com.cstech.cms.service.ChargerService;
import com.cstech.cms.service.SiteAccessService;
import com.cstech.cms.utility.CommonPageUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/chargers")
@RequiredArgsConstructor
@Tag(name = "Charger Management", description = "Endpoints for registering, updating, and retrieving charger information")
public class ChargerController {

    private final ChargerService chargerService;
    private final SiteAccessService siteAccessService;

    @Operation(
            summary = "Register a new charger",
            description = "Creates a new charger record in the system (Admin only)",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Charger registered successfully",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ChargerRegisterResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400",
                    description = "Invalid input data",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "409",
                    description = "Charger already exists with the given ID",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponse.class)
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
    @PostMapping
    public ResponseEntity<ApiResponse<ChargerRegisterResponse>> register(
            @RequestBody @Valid ChargerCreateRequest chargerCreateRequest) {

        ChargerResponse charger = chargerService.register(chargerCreateRequest);
        ChargerRegisterResponse chargerRegisterResponse = ChargerRegisterResponse.builder()
                                                               .chargerId(charger.getChargerId())
                                                               .authToken(charger.getAuthToken())
                                                               .build();

        // 🔐 Return token only once
        return ResponseEntity.ok(
                ApiResponse.<ChargerRegisterResponse>builder()
                        .data(chargerRegisterResponse)
                        .message(List.of(new ResponseMessage("Charger Registered Successfully")))
                        .status(Boolean.TRUE).build());
    }

    @Operation(
            summary = "Update charger details",
            description = "Updates an existing charger record (Admin only)",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Charger updated successfully",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ChargerResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404",
                    description = "Charger not found",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponse.class)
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
    @PutMapping("/{chargerId}")
    public ResponseEntity<ApiResponse<ChargerResponse>> update(
            @PathVariable String chargerId,
            @RequestBody ChargerUpdateRequest chargerUpdateRequest) {

        ChargerResponse charger = chargerService.update(chargerId, chargerUpdateRequest);;
        return ResponseEntity.ok(ApiResponse.<ChargerResponse>builder()
                .data(charger)
                .status(Boolean.TRUE)
                .message(List.of(new ResponseMessage("Charger Updated Successfully")))
                .build());
    }

    @Operation(
            summary = "Get all chargers",
            description = "Retrieve a list of all chargers (Admin/Engineer only)",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "List of chargers retrieved successfully",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ChargerResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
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
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            )
    })
    @GetMapping
    public ResponseEntity<ApiResponse<List<ChargerResponse>>> getAll() {
        List<ChargerResponse> chargerList = chargerService.getAll();
        return ResponseEntity.ok(ApiResponse.<List<ChargerResponse>>builder()
                .data(chargerList)
                .status(Boolean.TRUE)
                        .message(List.of(new ResponseMessage("All Chargers Retrieved Successfully")))
                .build());
    }

    @Operation(
            summary = "Get charger by ID",
            description = "Retrieve details for a specific charger (Admin/Engineer only)",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Charger details retrieved successfully",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ChargerResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404",
                    description = "Charger not found",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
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
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            )
    })
    @GetMapping("/{chargerId}")
    public ResponseEntity< ApiResponse<ChargerResponse>> getChargerById(@PathVariable String chargerId) {
         return ResponseEntity.ok(ApiResponse.<ChargerResponse>builder()
                               .data(chargerService.getById(chargerId))
                               .status(Boolean.TRUE)
                               .message(List.of(new ResponseMessage("Charger Details Retrieved Successfully")))
                               .build());
    }

    @Operation(
            summary = "Get chargers by site ID",
            description = "Retrieve a list of chargers associated with a specific site (Admin/Engineer only)",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Chargers for the specified site retrieved successfully",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ChargerResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403",
                    description = "Access denied - invalid site access for current user",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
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
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            )
    })
    @GetMapping("/site/{siteId}")
    public ResponseEntity<ApiResponse<List<ChargerResponse>>> getChargersBySite(@PathVariable Long siteId) {
        siteAccessService.validateAndSetCurrentSite(siteId);
        List<ChargerResponse> chargerList = chargerService.getChargersBySiteId(siteId);
        return ResponseEntity.ok(ApiResponse.<List<ChargerResponse>>builder()
                .data(chargerList)
                .status(Boolean.TRUE)
                .message(List.of(new ResponseMessage("Chargers for site retrieved successfully")))
                .build());
    }

    @Operation(
            summary = "Get chargers full status by site ID",
            description = "Retrieve a list of chargers with their connector statuses for a specific site (Admin/Engineer only)",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Chargers full status for the specified site retrieved successfully",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ChargerFullStatusResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403",
                    description = "Access denied - invalid site access for current user",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            )
    })
    @GetMapping("/site/{siteId}/full-status")
    public ResponseEntity<ApiResponse<List<ChargerFullStatusResponse>>> getChargersFullStatusBySite(@PathVariable Long siteId) {
        siteAccessService.validateAndSetCurrentSite(siteId);
        List<ChargerFullStatusResponse> chargerList = chargerService.getChargersFullStatusBySiteId(siteId);
        return ResponseEntity.ok(ApiResponse.<List<ChargerFullStatusResponse>>builder()
                .data(chargerList)
                .status(Boolean.TRUE)
                .message(List.of(new ResponseMessage("Chargers full status for site retrieved successfully")))
                .build());
    }

    @Operation(
            summary = "Search chargers",
            description = "Retrieve a paginated list of chargers based on filters (Admin/Engineer only)",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Chargers retrieved successfully",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = PageResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400",
                    description = "Invalid filter criteria",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401",
                    description = "Unauthorized - JWT token is missing or invalid",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            )
    })
    @PostMapping("/search")
    public ResponseEntity<ApiResponse<PageResponse<ChargerSearchResponse>>> searchChargers(
            @RequestBody @Valid ChargerFilterRequest request) {

        Page<ChargerSearchResponse> page = chargerService.searchChargers(request);
        PageResponse<ChargerSearchResponse> response = CommonPageUtil.toPageResponse(page);

        return ResponseEntity.ok(
                ApiResponse.<PageResponse<ChargerSearchResponse>>builder()
                        .data(response)
                        .message(List.of(new ResponseMessage("Chargers retrieved successfully")))
                        .status(Boolean.TRUE)
                        .message(List.of(new ResponseMessage("Search Results Retrieved Successfully")))
                        .build()
        );
    }



    @Operation(
            summary = "Get charger full status",
            description = "Retrieve charger details along with all its connectors' statuses (Admin/Engineer only)",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Charger full status retrieved successfully",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ChargerFullStatusResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404",
                    description = "Charger not found",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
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
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            )
    })
    @GetMapping("/{chargerId}/full-status")
    public ResponseEntity<ApiResponse<ChargerFullStatusResponse>> getChargerStatusWithConnectorsStatus(@PathVariable String chargerId) {
        return ResponseEntity.ok(
                ApiResponse.<ChargerFullStatusResponse>builder()
                        .data(chargerService.getChargerStatusWithConnectorsStatus(chargerId))
                        .status(Boolean.TRUE)
                        .message(List.of(new ResponseMessage("Charger Status Retrieved Successfully")))
                        .build()
        );
    }

    @Operation(
            summary = "Get all chargers full status",
            description = "Retrieve details and connector statuses for all chargers (Admin/Engineer only)",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "All chargers full status retrieved successfully",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ChargerFullStatusResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400",
                    description = "Invalid filter criteria",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401",
                    description = "Unauthorized - JWT token is missing or invalid",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403",
                    description = "Access denied - insufficient permissions (ADMIN or MANAGER required)",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            )
    })
    @GetMapping("/full-status")
    public ResponseEntity<ApiResponse<List<ChargerFullStatusResponse>>> getAllFullStatuses() {
        return ResponseEntity.ok(
                ApiResponse.<List<ChargerFullStatusResponse>>builder()
                        .data(chargerService.getAllChargersStatusesWithConnectorsStatus())
                        .status(Boolean.TRUE)
                        .message(List.of(new ResponseMessage("Charger Status Retrieved Successfully")))
                        .build()
        );
    }

    @Operation(
            summary = "Search all chargers full status",
            description = "Retrieve details and connector statuses for all chargers with filters (Admin/Engineer only)",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Filtered chargers full status retrieved successfully",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ChargerFullStatusResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400",
                    description = "Invalid filter criteria",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401",
                    description = "Unauthorized - JWT token is missing or invalid",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponse.class)
            )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403",
                    description = "Access denied - insufficient permissions (ADMIN or MANAGER required)",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            )
    })
    @PostMapping("/full-status/search")
    public ResponseEntity<ApiResponse<PageResponse<ChargerFullStatusResponse>>> searchAllFullStatuses(
            @RequestBody ChargerFilterRequest request) {
        return ResponseEntity.ok(
                ApiResponse.<PageResponse<ChargerFullStatusResponse>>builder()
                        .data(chargerService.getFilteredChargersStatusesWithConnectorsStatus(request))
                        .status(Boolean.TRUE)
                        .message(List.of(new ResponseMessage("Filtered Charger Statuses Retrieved Successfully")))
                        .build()
        );
    }

    @Operation(
            summary = "Export chargers to CSV",
            description = "Download a CSV file of chargers matching the filter criteria",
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
    public void exportChargers(@RequestBody @Valid ChargerFilterRequest request, HttpServletResponse response) throws IOException {
        chargerService.exportChargers(request, response);
    }

    @Operation(
            summary = "Export site chargers to CSV",
            description = "Download a CSV file of chargers for a specific site matching the filter criteria",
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
    public void exportChargersBySite(
            @PathVariable Long siteId,
            @RequestBody @Valid ChargerFilterRequest request,
            HttpServletResponse response) throws IOException {
        siteAccessService.validateAndSetCurrentSite(siteId);
        chargerService.exportChargers(request, response);
    }
}
