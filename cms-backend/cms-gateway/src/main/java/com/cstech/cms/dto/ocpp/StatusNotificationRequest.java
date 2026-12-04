package com.cstech.cms.dto.ocpp;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "Request to notify the status of a connector or charger")
public class StatusNotificationRequest {

    @NotNull
    @Schema(description = "Identifier of the connector", example = "1")
    private Integer connectorId;

    @NotNull
    @Schema(description = "Current status of the connector", example = "Available")
    private String status;

    @NotNull
    @Schema(description = "Error code if the status is Faulted", example = "NoError")
    private String errorCode;

    @Schema(description = "Timestamp of the status change", example = "2023-10-27T10:00:00Z")
    private String timestamp;

    @Schema(description = "Vendor specific error code", example = "E123")
    private String vendorErrorCode;
}
