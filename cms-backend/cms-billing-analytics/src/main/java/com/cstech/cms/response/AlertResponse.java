package com.cstech.cms.response;

import com.cstech.cms.enums.AlertSeverity;
import com.cstech.cms.enums.AlertType;
import io.swagger.v3.oas.annotations.media.Schema;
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
@Schema(description = "Alert response object containing alert details")
public class AlertResponse {

    @Schema(description = "Unique identifier for the alert", example = "1")
    private Long id;

    @Schema(description = "Company identifier associated with the alert", example = "1")
    private Long companyId;

    @Schema(description = "Site identifier associated with the alert", example = "1")
    private Long siteId;

    @Schema(description = "Name of the site associated with the alert", example = "Airport South Terminal")
    private String siteName;

    @Schema(
            description = "Type of alert",
            example = "TRANSACTION",
            allowableValues = {"TRANSACTION", "CHARGER", "CONNECTOR", "METER", "SECURITY"}
    )
    private AlertType type;

    @Schema(
            description = "Severity level of the alert",
            example = "WARNING",
            allowableValues = {"INFO", "WARNING", "CRITICAL"}
    )
    private AlertSeverity severity;

    @Schema(
            description = "Unique identifier of the charger",
            example = "CHARGER-001"
    )
    private String chargerId;

    @Schema(
            description = "Connector ID (nullable - applicable only for connector-specific alerts)",
            example = "1",
            nullable = true
    )
    private Integer connectorId;

    @Schema(
            description = "Transaction ID (nullable - applicable only for transaction-related alerts)",
            example = "12345",
            nullable = true
    )
    private Integer transactionId;

    @Schema(description = "Name of the customer associated with the alert", example = "John Doe")
    private String customerName;

    @Schema(
            description = "Error code associated with the alert",
            example = "CONN_TIMEOUT"
    )
    private String errorCode;

    @Schema(
            description = "Detailed message describing the alert",
            example = "Charger connection timeout detected"
    )
    private String message;

    @Schema(
            description = "Resolution status of the alert",
            example = "false",
            defaultValue = "false"
    )
    private boolean resolved = false;

    @Schema(
            description = "Timestamp when the alert was created",
            example = "2024-04-09T12:30:45",
            pattern = "yyyy-MM-dd'T'HH:mm:ss"
    )
    private LocalDateTime createdAt;

    @Schema(
            description = "Timestamp when the alert was resolved (null if unresolved)",
            example = "2024-04-09T13:15:20",
            pattern = "yyyy-MM-dd'T'HH:mm:ss",
            nullable = true
    )
    private LocalDateTime resolvedAt;

    @Schema(
            description = "Reason for alert resolution (null if unresolved)",
            example = "Charger restarted successfully",
            nullable = true
    )
    private String resolvedReason;
}
