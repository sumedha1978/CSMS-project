package com.cstech.cms.dto.siteTelemetry;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Site utilization response for historical data")
public class SiteUtilizationResponse {

    @Schema(description = "Average available chargers", example = "5.5")
    private Double available;

    @Schema(description = "Average occupied chargers", example = "2.3")
    private Double occupied;

    @Schema(description = "Average faulted chargers", example = "0.2")
    private Double faulted;

    @Schema(description = "Average offline chargers", example = "1.0")
    private Double offline;
}
