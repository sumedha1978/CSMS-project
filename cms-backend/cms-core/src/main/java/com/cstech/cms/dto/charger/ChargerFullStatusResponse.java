package com.cstech.cms.dto.charger;

import com.cstech.cms.dto.connector.ConnectorStatusResponse;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Setter
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "Combined response containing charger details and its connectors' statuses")
public class ChargerFullStatusResponse {

    @Schema(description = "Details of the charger")
    private ChargerResponse charger;

    @Schema(description = "List of statuses for all connectors belonging to this charger")
    private List<ConnectorStatusResponse> connectors;
}

