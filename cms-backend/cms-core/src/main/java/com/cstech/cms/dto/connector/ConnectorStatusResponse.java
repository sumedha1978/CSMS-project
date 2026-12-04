package com.cstech.cms.dto.connector;

import com.cstech.cms.enums.ConnectorOperationalStatus;
import com.cstech.cms.enums.ConnectorType;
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
@Builder
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "Response object containing connector status information")
public class ConnectorStatusResponse {
    @Schema(description = "Company identifier", example = "1")
    private Long companyId;

    @Schema(description = "Site identifier", example = "1")
    private Long siteId;

    @Schema(description = "Unique identifier for the charger", example = "CHARGER_001")
    private String chargerId;

    @Schema(description = "Identifier for the connector on the charger", example = "1")
    private Integer connectorId;

    @Schema(description = "Current operational status of the connector")
    @Enumerated(EnumType.STRING)
    private ConnectorOperationalStatus status;

    @Schema(description = "OCPP error code if any", example = "NoError")
    private OcppErrorCode errorCode;

    @Schema(description = "Vendor specific error code if any", example = "0")
    private String vendorErrorCode;

    @Schema(description = "Timestamp of the last status update")
    private LocalDateTime lastStatusUpdate;

    @Schema(description = "Type of the connector")
    private ConnectorType connectorType;
}
