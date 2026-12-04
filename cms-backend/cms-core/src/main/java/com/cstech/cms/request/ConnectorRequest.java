package com.cstech.cms.request;


import com.cstech.cms.enums.ConnectorOperationalStatus;
import com.cstech.cms.ocpp.error.OcppErrorCode;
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
@Schema(description = "Request object for updating connector status or reporting alerts")
public class ConnectorRequest {
    @Schema(description = "Type of alert if any")
    private String type;

    @Schema(description = "Unique identifier for the charger", example = "CHARGER_001")
    private String chargerId;

    @Schema(description = "Identifier for the connector on the charger", example = "1")
    private Integer connectorId;

    @Schema(description = "Current operational status to set")
    @Enumerated(EnumType.STRING)
    private ConnectorOperationalStatus status;

    @Schema(description = "OCPP error code if any", example = "NoError")
    private OcppErrorCode errorCode;

    @Schema(description = "Vendor specific error code if any", example = "0")
    private String vendorErrorCode;

    @Schema(description = "Custom message or details about the update", example = "Status updated via CMS")
    private String message;

    @Schema(description = "Identifier of the active transaction if any", example = "123")
    private Integer transactionId;

    @Schema(description = "Name of the customer associated with the transaction")
    private String customerName;

    @Schema(description = "Timestamp of the status change or event")
    private LocalDateTime timestamp;
}
