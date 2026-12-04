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

    @Schema(description = "Uptime percentage alias", example = "98.4")
    private Double uptime;

    @Schema(description = "Uptime change percentage compared to the previous period", example = "2.3")
    private Double uptimeChange;

    @Schema(description = "Utilization percentage for the selected period", example = "68.0")
    private Double utilization;

    @Schema(description = "Utilization change percentage compared to the previous period", example = "5.4")
    private Double utilizationChange;

    @Schema(description = "Total revenue for the selected period", example = "1500.25")
    private BigDecimal totalRevenue;

    @Schema(description = "Revenue change percentage compared to the previous period", example = "12.6")
    private Double revenueChange;

    @Schema(description = "Total energy consumption in kWh for the selected period", example = "4500.50")
    private Double totalEnergyConsumption;

    @Schema(description = "Energy delivered in kWh alias", example = "2450.0")
    private Double energyDelivered;

    @Schema(description = "Energy delivered change percentage compared to the previous period", example = "9.7")
    private Double energyChange;
}
