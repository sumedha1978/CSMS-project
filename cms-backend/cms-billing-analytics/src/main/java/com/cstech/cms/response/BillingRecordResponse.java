package com.cstech.cms.response;

import com.cstech.cms.enums.BillingStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Schema(description = "Response object representing a billing record")
public class BillingRecordResponse {

    @Schema(description = "Unique ID of the billing record", example = "1")
    private Long id;

    @Schema(description = "Company identifier", example = "1")
    private Long companyId;

    @Schema(description = "Site identifier", example = "1")
    private Long siteId;

    @Schema(description = "Address of the site", example = "123 Main St, Springfield")
    private String siteAddress;

    @Schema(description = "ID of the associated charging transaction", example = "12345")
    private Integer transactionId;

    @Schema(description = "Energy consumed in the transaction (kWh)", example = "25.5")
    private BigDecimal energyKwh;

    @Schema(description = "Rate applied per kWh", example = "7.50")
    private BigDecimal ratePerKwh;

    @Schema(description = "Total amount billed", example = "191.25")
    private BigDecimal totalAmount;

    @Schema(description = "Timestamp when the bill was generated", example = "2023-10-27T10:15:30")
    private LocalDateTime billedAt;

    @Schema(description = "ID of the customer associated with the bill", example = "101")
    private Long customerId;

    @Schema(description = "Name of the customer associated with the bill", example = "John Doe")
    private String customerName;

    @Schema(description = "Current status of the bill", example = "GENERATED")
    private BillingStatus status;

    @Schema(description = "Currency of the transaction", example = "INR")
    private String currency;
}
