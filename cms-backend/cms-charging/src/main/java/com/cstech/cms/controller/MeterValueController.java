package com.cstech.cms.controller;

import com.cstech.cms.dto.ocpp.GroupedMeterValues;
import com.cstech.cms.response.ApiResponse;
import com.cstech.cms.response.ResponseMessage;
import com.cstech.cms.service.MeterValueService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/ocpp")
@RequiredArgsConstructor
@Tag(name = "Meter Value Management", description = "Endpoints for querying charger meter value logs")
@SecurityRequirement(name = "Bearer Authentication")
public class MeterValueController {

    private final MeterValueService meterValueService;

    @Operation(
            summary = "Get meter values by transaction ID",
            description = "Retrieve grouped and filtered meter values for a specific transaction ID",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Meter values retrieved successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Transaction not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT', 'ENGINEER', 'CUSTOMER')")
    @GetMapping("/meter-values/{transactionId}")
    public ResponseEntity<ApiResponse<List<GroupedMeterValues>>> getMeterValues(
            @Parameter(description = "ID of the transaction to query meter values for") @PathVariable Integer transactionId) {
        List<GroupedMeterValues> data = meterValueService.getGroupedFilteredMeterValues(null, null, transactionId);
        return ResponseEntity.ok(ApiResponse.<List<GroupedMeterValues>>builder()
                .status(Boolean.TRUE)
                .data(data)
                .message(List.of(new ResponseMessage("Meter values retrieved successfully")))
                .build());
    }

    @Operation(
            summary = "Get meter values by site ID",
            description = "Retrieve grouped meter values for all chargers in a specific site ID",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Site meter values retrieved successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Site not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT', 'ENGINEER')")
    @GetMapping("/site/{siteId}/meter-values")
    public ResponseEntity<ApiResponse<List<GroupedMeterValues>>> getMeterValuesBySite(
            @Parameter(description = "ID of the site to query meter values for") @PathVariable Long siteId) {
        List<GroupedMeterValues> data = meterValueService.getGroupedMeterValuesBySite(siteId);
        return ResponseEntity.ok(ApiResponse.<List<GroupedMeterValues>>builder()
                .status(Boolean.TRUE)
                .data(data)
                .message(List.of(new ResponseMessage("Site meter values retrieved successfully")))
                .build());
    }
}
