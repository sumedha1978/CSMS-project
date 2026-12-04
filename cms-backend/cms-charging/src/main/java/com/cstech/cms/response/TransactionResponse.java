package com.cstech.cms.response;

import com.cstech.cms.enums.TransactionState;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Setter
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Response object containing charging transaction details")
public class TransactionResponse {

    @Schema(description = "Internal database ID of the transaction", example = "101")
    private Long id;

    @Schema(description = "Unique ID of the charger", example = "CHR-001")
    private String chargerId;

    @Schema(description = "Identifier of the connector on the charger", example = "1")
    private Integer connectorId;

    @Schema(description = "OCPP transaction identifier assigned by the charger", example = "12345")
    private Integer transactionId;

    @Schema(description = "ID of the customer who performed the transaction", example = "50")
    private Long customerId;

    @Schema(description = "Full name of the customer", example = "John Doe")
    private String customerName;

    @Schema(description = "Meter value at the start of the transaction in Wh", example = "1000")
    private Integer meterStart;

    @Schema(description = "Meter value at the end of the transaction in Wh", example = "1500")
    private Integer meterStop;

    @Schema(description = "Timestamp when the transaction started")
    private LocalDateTime startTime;

    @Schema(description = "Timestamp when the transaction ended")
    private LocalDateTime endTime;

    @Schema(description = "Total energy consumed in kWh", example = "12.5")
    private Double energyConsumedKwh;

    @Schema(description = "Reason for stopping the transaction", example = "EVDisconnected")
    private String stopReason;

    @Schema(description = "Total amount charged for the transaction", example = "150.00")
    private BigDecimal totalAmount;

    @Schema(description = "Current state of the transaction")
    private TransactionState state;
}