package com.cstech.cms.dto.ocpp;

import com.cstech.cms.enums.TransactionState;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Details of a charging transaction")
public class ChargingTransactionResponse {

    @Schema(description = "Primary key of the transaction record", example = "101")
    private Long id;

    @Schema(description = "Company identifier associated with the transaction", example = "1")
    private Long companyId;

    @Schema(description = "Site identifier associated with the transaction", example = "1")
    private Long siteId;

    @Schema(description = "Identifier of the charger", example = "CP-001")
    private String chargerId;

    @Schema(description = "Identifier of the connector", example = "1")
    private Integer connectorId;

    @Schema(description = "OCPP transaction identifier", example = "12345")
    private Integer transactionId;

    @Schema(description = "Identifier of the customer", example = "50")
    private Long customerId;

    @Schema(description = "Meter value at the start of the transaction", example = "1000")
    private Integer meterStart;

    @Schema(description = "Meter value at the end of the transaction", example = "1500")
    private Integer meterStop;

    @Schema(description = "Timestamp when the transaction started")
    private LocalDateTime startTime;

    @Schema(description = "Timestamp when the transaction ended")
    private LocalDateTime endTime;

    @Schema(description = "Total energy consumed in kWh", example = "12.5")
    private Double energyConsumedKwh;

    @Schema(description = "Reason for stopping the transaction", example = "EVDisconnected")
    private String stopReason;

    @Schema(description = "Current state of the transaction")
    @Enumerated(EnumType.STRING)
    private TransactionState state;

}
