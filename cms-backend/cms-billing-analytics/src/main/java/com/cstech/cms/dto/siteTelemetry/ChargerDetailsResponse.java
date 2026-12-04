package com.cstech.cms.dto.siteTelemetry;

import com.cstech.cms.dto.charger.ChargerResponse;
import com.cstech.cms.dto.connector.ConnectorStatusResponse;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Detailed charger information including connectors")
public class ChargerDetailsResponse {

    @Schema(description = "Charger basic information")
    private ChargerResponse charger;

    @Schema(description = "List of connectors for this charger")
    private List<ConnectorStatusResponse> connectors;
}
