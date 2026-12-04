package com.cstech.cms.dto.siteTelemetry;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Site telemetry overview response")
public class SiteOverviewResponse {

    @Schema(description = "Total number of active sites", example = "7")
    private Long totalSites;

    @Schema(description = "Total number of chargers", example = "10")
    private Long totalChargers;

    @Schema(description = "Currently available chargers", example = "5")
    private Long availableNow;

    @Schema(description = "Currently occupied chargers", example = "2")
    private Long occupied;

    @Schema(description = "Faulted chargers", example = "1")
    private Long faulted;

    @Schema(description = "Offline chargers", example = "1")
    private Long offline;

    @Schema(description = "Today's energy consumption in kWh", example = "585.60")
    private Double energyKwh;

    @Schema(description = "Total revenue", example = "15420.25")
    private BigDecimal revenue;
}