package com.cstech.cms.dto.billing;

import com.cstech.cms.enums.BillingStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "Detailed invoice information for a specific transaction")
public class InvoiceResponse {

    @Schema(description = "Unique ID of the invoice", example = "5001")
    private Long invoiceId;

    @Schema(description = "ID of the associated charging transaction", example = "12345")
    private Integer transactionId;

    @Schema(description = "ID of the customer who was billed", example = "101")
    private Long customerId;

    @Schema(description = "Energy consumed in this transaction (kWh)", example = "45.5")
    private BigDecimal energyKwh;

    @Schema(description = "Rate applied per kWh", example = "8.50")
    private BigDecimal ratePerKwh;

    @Schema(description = "Total amount for this invoice", example = "386.75")
    private BigDecimal totalAmount;

    @Schema(description = "Timestamp when the invoice was generated", example = "2023-10-27T10:15:30")
    private LocalDateTime billedAt;

    @Schema(description = "Current status of the billing record", example = "GENERATED")
    private BillingStatus status;
}
