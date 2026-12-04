package com.cstech.cms.dto.analytics;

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
@Schema(description = "Health analytics cards response")
public class HealthCardsResponse {

    @Schema(description = "Total number of sites", example = "10")
    private Long totalSites;

    @Schema(description = "Number of healthy sites", example = "7")
    private Long healthySites;

    @Schema(description = "Number of warning sites", example = "2")
    private Long warningSites;

    @Schema(description = "Number of critical sites", example = "1")
    private Long criticalSites;

    @Schema(description = "Average uptime percentage across all selected sites", example = "98.5")
    private Double averageUptime;

    @Schema(description = "Total revenue for the selected period", example = "1500.25")
    private BigDecimal totalRevenue;

    @Schema(description = "Total energy consumption in kWh for the selected period", example = "4500.50")
    private Double totalEnergyConsumption;
}
