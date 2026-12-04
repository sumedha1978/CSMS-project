package com.cstech.cms.dto.billing;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Response containing billing history summary and invoices for a customer")
public class CustomerBillingHistoryResponse {

    @Schema(description = "Unique ID of the customer", example = "101")
    private Long customerId;

    @Schema(description = "Total energy consumed across all transactions (kWh)", example = "450.75")
    private BigDecimal totalEnergyKwh;

    @Schema(description = "Total amount billed across all transactions", example = "3500.50")
    private BigDecimal totalAmount;

    @Schema(description = "List of detailed invoices for the customer")
    private List<InvoiceResponse> invoices;
}
