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
@Schema(description = "Site infrastructure telemetry response")
public class SiteInfrastructureResponse {

    @Schema(description = "Site ID", example = "1")
    private Long siteId;

    @Schema(description = "Site name", example = "Airport South Terminal")
    private String siteName;

    @Schema(description = "Current site health status", example = "HEALTHY")
    private String status;

    @Schema(description = "Total chargers in site", example = "12")
    private Long totalChargers;

    @Schema(description = "Available chargers", example = "8")
    private Long available;

    @Schema(description = "Occupied chargers", example = "2")
    private Long occupied;

    @Schema(description = "Faulted chargers", example = "1")
    private Long faulted;

    @Schema(description = "Offline chargers", example = "1")
    private Long offline;

    @Schema(description = "Site uptime percentage", example = "98.5")
    private Double uptimePercentage;

    @Schema(description = "Site occupancy percentage", example = "25.0")
    private Double occupancyPercentage;

    @Schema(description = "Site health score", example = "92.4")
    private Double healthScore;

    @Schema(description = "Site revenue", example = "15420.50")
    private BigDecimal revenue;

    @Schema(description = "Site energy consumed (kWh)", example = "450.5")
    private Double energyConsumed;

    @Schema(description = "Total alerts count for the selected period", example = "5")
    private Long alertCount;
    }