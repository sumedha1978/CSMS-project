package com.cstech.cms.dto.siteTelemetry;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Site health trend response")
public class SiteHealthTrendResponse {

    @Schema(description = "Snapshot timestamp", example = "2024-06-01T12:00:00Z")
    private Instant snapshotTime;

    @Schema(description = "Health score", example = "92.5")
    private Double healthScore;

    @Schema(description = "Uptime percentage", example = "96.3")
    private Double uptimePercentage;

    @Schema(description = "Occupancy percentage", example = "45.0")
    private Double occupancyPercentage;

    @Schema(description = "Available chargers", example = "8")
    private Long availableChargers;

    @Schema(description = "Occupied chargers", example = "2")
    private Long occupiedChargers;

    @Schema(description = "Faulted chargers", example = "1")
    private Long faultedChargers;

    @Schema(description = "Offline chargers", example = "1")
    private Long offlineChargers;
}