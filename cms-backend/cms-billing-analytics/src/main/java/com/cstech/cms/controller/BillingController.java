package com.cstech.cms.controller;

import com.cstech.cms.dto.billing.CustomerBillingHistoryResponse;
import com.cstech.cms.dto.billing.InvoiceResponse;
import com.cstech.cms.request.BillingFilterRequest;
import com.cstech.cms.response.ApiResponse;
import com.cstech.cms.response.BillingRecordResponse;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.response.ResponseMessage;
import com.cstech.cms.service.BillingService;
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
@RequestMapping("/api/billing")
@Tag(name = "Billing Management", description = "Endpoints for generating and retrieving billing records and invoices")
public class BillingController {

    private final BillingService billingService;
    private final SiteAccessService siteAccessService;

    public BillingController(BillingService billingService, SiteAccessService siteAccessService) {
        this.billingService = billingService;
        this.siteAccessService = siteAccessService;
    }

    @Operation(
            summary = "Get invoice by transaction ID",
            description = "Retrieve invoice details for a specific transaction",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Invoice retrieved successfully",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = InvoiceResponse.class)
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
                    description = "Invoice or transaction not found",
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
    @GetMapping("/transaction/{transactionId}")
    public ResponseEntity<ApiResponse<InvoiceResponse>> getInvoiceByTransaction(
            @PathVariable Integer transactionId) {

        return ResponseEntity.ok(ApiResponse.<InvoiceResponse>builder()
                        .status(Boolean.TRUE)
                        .data(billingService.getInvoiceByTransaction(transactionId))
                        .message(List.of(new ResponseMessage("Invoice retrieved successfully")))
                        .build());
    }

    @Operation(
            summary = "Get billing history for a customer",
            description = "Retrieve all invoices and summary for a specific customer",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Billing history retrieved successfully",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = CustomerBillingHistoryResponse.class)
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
                    description = "Customer not found",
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
    @GetMapping("/customer/{customerId}")
    public ResponseEntity<ApiResponse<CustomerBillingHistoryResponse>>  getCustomerBillingHistory(
            @PathVariable Long customerId) {

        return ResponseEntity.ok(ApiResponse.<CustomerBillingHistoryResponse>builder()
                        .status(Boolean.TRUE)
                        .data(billingService.getCustomerBillingHistory(customerId))
                        .message(List.of(new ResponseMessage("Customer billing history retrieved successfully")))
                        .build());
    }

    @Operation(
            summary = "Get all billing records",
            description = "Retrieve all billing records in the system (Admin/Manager only)",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "All bills retrieved successfully",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = BillingRecordResponse.class)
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
    @GetMapping("/all")
    public ResponseEntity<ApiResponse<List<BillingRecordResponse>>> getAllBills() {
        return ResponseEntity.ok(ApiResponse.<List<BillingRecordResponse>>builder()
                .status(Boolean.TRUE)
                .data(billingService.getAllBills())
                .message(List.of(new ResponseMessage("All billing records retrieved successfully")))
                .build());
    }

    @Operation(
            summary = "Get all billing records by site",
            description = "Retrieve all billing records associated with a specific site",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Site billing records retrieved successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Site not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/site/{siteId}/all")
    public ResponseEntity<ApiResponse<List<BillingRecordResponse>>> getAllBillsBySite(@PathVariable Long siteId) {
        siteAccessService.validateAndSetCurrentSite(siteId);
        return ResponseEntity.ok(ApiResponse.<List<BillingRecordResponse>>builder()
                .status(Boolean.TRUE)
                .data(billingService.getAllBills())
                .message(List.of(new ResponseMessage("Site billing records retrieved successfully")))
                .build());
    }

    @Operation(
            summary = "Search billing records",
            description = "Search for billing records with filters, sorting, and pagination",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Billing records retrieved successfully",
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
    public ResponseEntity<ApiResponse<PageResponse<BillingRecordResponse>>> searchBills(
            @RequestBody @Valid BillingFilterRequest request) {
        return ResponseEntity.ok(ApiResponse.<PageResponse<BillingRecordResponse>>builder()
                .status(true)
                .message(List.of(new ResponseMessage("Billing records retrieved successfully")))
                .data(billingService.searchBills(request))
                .build());
    }

    @Operation(
            summary = "Search billing records by site",
            description = "Search for billing records associated with a specific site with filters, sorting, and pagination",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Site billing records retrieved successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Invalid request"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Site not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @PostMapping("/site/{siteId}/search")
    public ResponseEntity<ApiResponse<PageResponse<BillingRecordResponse>>> searchBillsBySite(
            @PathVariable Long siteId,
            @RequestBody @Valid BillingFilterRequest request) {
        siteAccessService.validateAndSetCurrentSite(siteId);
        return ResponseEntity.ok(ApiResponse.<PageResponse<BillingRecordResponse>>builder()
                .status(true)
                .message(List.of(new ResponseMessage("Site billing records retrieved successfully")))
                .data(billingService.searchBills(request))
                .build());
    }

    @Operation(
            summary = "Export billing records to CSV",
            description = "Download a CSV file of billing records matching the filter criteria",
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
    public void exportBills(@RequestBody @Valid BillingFilterRequest request, HttpServletResponse response) throws IOException {
        billingService.exportBills(request, response);
    }

    @Operation(
            summary = "Export site billing records to CSV",
            description = "Download a CSV file of billing records for a specific site matching the filter criteria",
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
    public void exportBillsBySite(
            @PathVariable Long siteId,
            @RequestBody @Valid BillingFilterRequest request,
            HttpServletResponse response) throws IOException {
        siteAccessService.validateAndSetCurrentSite(siteId);
        billingService.exportBills(request, response);
    }
}
