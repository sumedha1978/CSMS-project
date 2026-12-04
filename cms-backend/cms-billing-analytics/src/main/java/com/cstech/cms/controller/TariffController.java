package com.cstech.cms.controller;

import com.cstech.cms.request.TariffScheduleRequest;
import com.cstech.cms.response.ApiResponse;
import com.cstech.cms.response.ResponseMessage;
import com.cstech.cms.response.TariffScheduleResponse;
import com.cstech.cms.service.SiteAccessService;
import com.cstech.cms.service.TariffService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/admin/tariff")
@RequiredArgsConstructor
@Tag(name = "Tariff Management", description = "Endpoints for updating electricity rates and schedules")
@SecurityRequirement(name = "Bearer Authentication")
@Slf4j
public class TariffController {

    private final TariffService tariffService;
    private final RestTemplate restTemplate;
    private final SiteAccessService siteAccessService;

    @Value("${charging.service.url:http://localhost:8088}")
    private String chargingServiceUrl;


    @Operation(
            summary = "Update electricity tariff rate",
            description = "Updates the global rate per kWh used for billing calculation."
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Tariff updated successfully",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400",
                    description = "Invalid rate value",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401",
                    description = "Unauthorized",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403",
                    description = "Forbidden - Admin access required",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class)))
    })
    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> updateTariffRate(
            @RequestParam BigDecimal ratePerKwh,
            @RequestParam(required = false) Long companyId) {
        
        if (companyId != null) {
            tariffService.updateRate(companyId, ratePerKwh);
        } else {
            tariffService.updateRate(ratePerKwh);
        }
        
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .status(true)
                .message(List.of(new ResponseMessage("Tariff updated successfully")))
                .data(null)
                .build());
    }

    @Operation(
            summary = "Get active rate by site",
            description = "Retrieve the active electricity rate per kWh for a specific site"
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Site tariff retrieved successfully",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Invalid site ID",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Authentication is required",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Site not found",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class)))
    })
    @GetMapping("/site/{siteId}")
    public ResponseEntity<ApiResponse<BigDecimal>> getTariffRateBySite(@PathVariable Long siteId) {
        siteAccessService.validateAndSetCurrentSite(siteId);
        return ResponseEntity.ok(ApiResponse.<BigDecimal>builder()
                .status(true)
                .message(List.of(new ResponseMessage("Site tariff retrieved successfully")))
                .data(tariffService.getActiveRatePerKwhForSite(siteId))
                .build());
    }

    // --- Time-of-Use Schedule Management ---

    @Operation(summary = "Create or update a tariff schedule",
            description = "Creates a tariff schedule or updates one when the request contains an ID.")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Schedule saved successfully",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Malformed or invalid request",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Authentication is required",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Site or schedule not found",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class)))
    })
    @PostMapping("/schedules")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER')")
    public ResponseEntity<ApiResponse<TariffScheduleResponse>> saveSchedule(
            @RequestBody @Valid TariffScheduleRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.<TariffScheduleResponse>builder()
                .status(true)
                .message(List.of(new ResponseMessage("Schedule saved successfully")))
                .data(tariffService.saveSchedule(request))
                .build());
    }

    @Operation(summary = "Get tariff schedules by site",
            description = "Retrieves enabled tariff schedules for a site ordered by start time.")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Schedules retrieved successfully",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Invalid site ID",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Authentication is required",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Site not found",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class)))
    })
    @GetMapping("/schedules/site/{siteId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT', 'ENGINEER')")
    public ResponseEntity<ApiResponse<List<TariffScheduleResponse>>> getSchedules(
            @PathVariable Long siteId
    ) {
        return ResponseEntity.ok(ApiResponse.<List<TariffScheduleResponse>>builder()
                .status(true)
                .message(List.of(new ResponseMessage("Schedules retrieved successfully")))
                .data(tariffService.getSchedulesBySite(siteId))
                .build());
    }

    @Operation(summary = "Delete a tariff schedule",
            description = "Deletes a tariff schedule by ID.")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Schedule deleted successfully",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Invalid schedule ID",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Authentication is required",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Schedule not found",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class)))
    })
    @DeleteMapping("/schedules/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteSchedule(@PathVariable Long id) {
        tariffService.deleteSchedule(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .status(true)
                .message(List.of(new ResponseMessage("Schedule deleted successfully")))
                .build());
    }

    @Operation(summary = "Apply tariff schedules to a site",
            description = "Applies the currently active tariff schedule's charging limit to chargers at the site.")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Schedules applied successfully",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Invalid site ID or charging command failure",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Authentication is required",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Site not found",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class)))
    })
    @PostMapping("/schedules/site/{siteId}/apply")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER')")
    public ResponseEntity<ApiResponse<Void>> applySchedules(@PathVariable Long siteId) {
        String url = chargingServiceUrl + "/api/smart-charging/apply-tariff/site/" + siteId;
        HttpHeaders headers = new HttpHeaders();
        String authHeader = getAuthorizationHeader();
        if (authHeader != null) {
            headers.set("Authorization", authHeader);
        }
        HttpEntity<Void> entity = new HttpEntity<>(headers);
        restTemplate.exchange(url, HttpMethod.POST, entity, Void.class);

        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .status(true)
                .message(List.of(new ResponseMessage("Schedules applied to chargers successfully")))
                .build());
    }

    private String getAuthorizationHeader() {
        try {
            ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attrs != null) {
                return attrs.getRequest().getHeader("Authorization");
            }
        } catch (Exception e) {
            log.warn("Failed to get Authorization header from RequestContextHolder", e);
        }
        return null;
    }
}
