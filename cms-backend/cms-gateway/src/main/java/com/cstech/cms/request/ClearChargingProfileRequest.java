package com.cstech.cms.request;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Setter
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Request for clearing charging profiles from a charger")
public class ClearChargingProfileRequest {

    @Schema(description = "Connector whose charging profiles should be cleared; use 0 for the entire charger",
            example = "1", minimum = "0")
    private Integer connectorId;

    @Schema(description = "Charging profile identifier to clear", example = "1001", minimum = "0")
    private Integer chargingProfileId;
}
