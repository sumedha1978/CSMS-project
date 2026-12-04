package com.cstech.cms.dto.charger;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Represents a single row in the unified charger activity log (OCPP message or Meter Value)")
public class ChargerActivityResponse {

    @Schema(description = "Type of the message (e.g., StartTransaction, Heartbeat, or 'MeterValue')", example = "StartTransaction")
    private String messageType;

    @Schema(description = "Direction of the message (e.g., CP→CMS or CMS→CP)", example = "CP→CMS")
    private String direction;

    @Schema(description = "The request payload (JSON string or formatted samples for MeterValues)")
    private String requestPayload;

    @Schema(description = "The response payload (JSON string or status)")
    private String responsePayload;

    @Schema(description = "The timestamp of the activity")
    private LocalDateTime timestamp;

    @Schema(description = "Associated Transaction ID", example = "514")
    private Integer transactionId;

    @Schema(description = "Associated Connector ID", example = "2")
    private Integer connectorId;
}
