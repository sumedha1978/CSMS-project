package com.cstech.cms.controller;

import com.cstech.cms.entity.ChargingTransaction;
import com.cstech.cms.mapper.TransactionMapper;
import com.cstech.cms.request.TransactionFilterRequest;
import com.cstech.cms.response.ApiResponse;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.response.ResponseMessage;
import com.cstech.cms.response.TransactionResponse;
import com.cstech.cms.service.TransactionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/ocpp")
@RequiredArgsConstructor
@Tag(name = "Transaction Management", description = "Endpoints for searching and managing charging transactions")
@SecurityRequirement(name = "Bearer Authentication")
public class TransactionController {

    private final TransactionService transactionService;

    @Operation(
            summary = "Get all transactions",
            description = "Retrieve all charging transactions matching the default filter (page 0, size 1000)",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Transactions retrieved successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT', 'ENGINEER')")
    @GetMapping("/transactions")
    public ResponseEntity<ApiResponse<PageResponse<TransactionResponse>>> getAllTransactions() {
        TransactionFilterRequest filter = new TransactionFilterRequest();
        filter.setPage(0);
        filter.setSize(1000); // large batch to mock get all
        PageResponse<TransactionResponse> data = transactionService.searchTransactions(filter);
        return ResponseEntity.ok(ApiResponse.<PageResponse<TransactionResponse>>builder()
                .status(Boolean.TRUE)
                .data(data)
                .message(List.of(new ResponseMessage("Transactions retrieved successfully")))
                .build());
    }

    @Operation(
            summary = "Get all transactions by site id",
            description = "Retrieve all transactions for a specific site (page 0, size 1000)",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Site transactions retrieved successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Site not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT', 'ENGINEER')")
    @GetMapping("/site/{siteId}/transactions")
    public ResponseEntity<ApiResponse<PageResponse<TransactionResponse>>> getAllTransactionsBySite(
            @Parameter(description = "ID of the site to retrieve transactions for") @PathVariable Long siteId) {
        TransactionFilterRequest filter = new TransactionFilterRequest();
        filter.setSiteId(siteId);
        filter.setPage(0);
        filter.setSize(1000);
        PageResponse<TransactionResponse> data = transactionService.searchTransactions(filter);
        return ResponseEntity.ok(ApiResponse.<PageResponse<TransactionResponse>>builder()
                .status(Boolean.TRUE)
                .data(data)
                .message(List.of(new ResponseMessage("Site transactions retrieved successfully")))
                .build());
    }

    @Operation(
            summary = "Search transactions",
            description = "Search and filter charging transactions based on dynamic criteria",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Transactions searched successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Invalid request payload"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT', 'ENGINEER')")
    @PostMapping("/transactions/search")
    public ResponseEntity<ApiResponse<PageResponse<TransactionResponse>>> searchTransactions(
            @RequestBody @Valid TransactionFilterRequest request) {
        PageResponse<TransactionResponse> data = transactionService.searchTransactions(request);
        return ResponseEntity.ok(ApiResponse.<PageResponse<TransactionResponse>>builder()
                .status(Boolean.TRUE)
                .data(data)
                .message(List.of(new ResponseMessage("Transactions searched successfully")))
                .build());
    }

    @Operation(
            summary = "Search transactions by site id",
            description = "Search and filter charging transactions within a specific site",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Site transactions searched successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Invalid request payload"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Site not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT', 'ENGINEER')")
    @PostMapping("/site/{siteId}/transactions/search")
    public ResponseEntity<ApiResponse<PageResponse<TransactionResponse>>> searchTransactionsBySite(
            @Parameter(description = "ID of the site to filter transactions by") @PathVariable Long siteId,
            @RequestBody @Valid TransactionFilterRequest request) {
        request.setSiteId(siteId);
        PageResponse<TransactionResponse> data = transactionService.searchTransactions(request);
        return ResponseEntity.ok(ApiResponse.<PageResponse<TransactionResponse>>builder()
                .status(Boolean.TRUE)
                .data(data)
                .message(List.of(new ResponseMessage("Site transactions searched successfully")))
                .build());
    }

    @Operation(
            summary = "Export transactions to CSV",
            description = "Export filtered charging transactions into a CSV download",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Transactions exported successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Invalid request payload"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT')")
    @PostMapping("/transactions/export")
    public void exportTransactions(
            @RequestBody @Valid TransactionFilterRequest request,
            HttpServletResponse response) throws IOException {
        transactionService.exportTransactions(request, response);
    }

    @Operation(
            summary = "Export transactions by site to CSV",
            description = "Export filtered charging transactions for a specific site into a CSV download",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Site transactions exported successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Invalid request payload"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Site not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT')")
    @PostMapping("/site/{siteId}/transactions/export")
    public void exportTransactionsBySite(
            @Parameter(description = "ID of the site to export transactions from") @PathVariable Long siteId,
            @RequestBody @Valid TransactionFilterRequest request,
            HttpServletResponse response) throws IOException {
        request.setSiteId(siteId);
        transactionService.exportTransactions(request, response);
    }

    @Operation(
            summary = "Get transaction details by ID",
            description = "Retrieve transaction details for a specific transaction ID",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Transaction retrieved successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Transaction not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT', 'ENGINEER', 'CUSTOMER')")
    @GetMapping("/transaction/{transactionId}")
    public ResponseEntity<ApiResponse<TransactionResponse>> getTransactionById(
            @Parameter(description = "ID of the transaction to retrieve") @PathVariable Integer transactionId) {
        ChargingTransaction tx = transactionService.getTransactionOrFail(transactionId);
        TransactionResponse data = TransactionMapper.INSTANCE.transactionEntityToTransactionResponse(tx);
        return ResponseEntity.ok(ApiResponse.<TransactionResponse>builder()
                .status(Boolean.TRUE)
                .data(data)
                .message(List.of(new ResponseMessage("Transaction retrieved successfully")))
                .build());
    }
}
