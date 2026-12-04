package com.cstech.cms.request;

import com.cstech.cms.enums.AlertSeverity;
import com.cstech.cms.enums.AlertType;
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
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Schema(description = "Request object for creating or updating an alert")
public class AlertRequest {

    @Schema(description = "Company identifier associated with the alert", example = "1")
    private Long companyId;

    @Schema(description = "Unique identifier for the charger", example = "CHR-001")
    private String chargerId;

    @Schema(description = "Connector identifier on the charger", example = "1")
    private Integer connectorId;

    @Schema(description = "Associated transaction identifier", example = "1001")
    private Integer transactionId;

    @Schema(description = "Name of the customer associated with the transaction")
    private String customerName;

    @Schema(description = "OCPP error code or system error code", example = "OverVoltage")
    private String errorCode;

    @Schema(description = "Human-readable error message", example = "Voltage exceeded 250V")
    private String message;

    @Schema(description = "Type of the alert", example = "CHARGER", allowableValues = {"TRANSACTION", "CHARGER", "CONNECTOR", "METER", "SECURITY"})
    @Enumerated(EnumType.STRING)
    private AlertType type;

    @Schema(description = "Severity level of the alert", example = "WARNING", allowableValues = {"INFO", "WARNING", "CRITICAL"})
    @Enumerated(EnumType.STRING)
    private AlertSeverity severity;

    @Schema(description = "Reason for the alert", example = "Power grid fluctuation")
    private String reason;

    @Schema(description = "Resolution status of the alert", example = "false")
    private Boolean resolved;

    @Schema(description = "Timestamp when the alert was resolved")
    private LocalDateTime resolvedAt;

    @Schema(description = "Reason for resolving the alert", example = "Hardware reset")
    private String resolvedReason;

    @Schema(description = "Timestamp when the alert was created")
    private LocalDateTime createdAt;
}
