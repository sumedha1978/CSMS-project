package com.cstech.cms.dto.billing;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Revenue Intelligence Overview & Summary Response containing KPI cards, summary metrics, and performance summary")
public class RevenueIntelligenceSummaryResponse {

    // Top KPI Cards
    @Schema(description = "Total revenue for the selected period", example = "1240000.00")
    private BigDecimal totalRevenue;

    @Schema(description = "Revenue growth percentage vs comparison period", example = "12.6")
    private Double revenueGrowth;

    @Schema(description = "Total energy delivered in kWh", example = "18400.00")
    private Double totalEnergyKwh;

    @Schema(description = "Total energy delivered in MWh", example = "18.40")
    private Double totalEnergyMwh;

    @Schema(description = "Energy growth percentage vs comparison period", example = "8.4")
    private Double energyGrowth;

    @Schema(description = "Total charging sessions count", example = "4820")
    private Long totalSessions;

    @Schema(description = "Sessions growth percentage vs comparison period", example = "10.1")
    private Double sessionsGrowth;

    @Schema(description = "Average revenue per session", example = "257.26")
    private BigDecimal avgRevenuePerSession;

    @Schema(description = "Average revenue per session growth percentage", example = "2.3")
    private Double avgRevenueGrowth;

    // Revenue Summary Block
    @Schema(description = "Total count of active sites", example = "24")
    private Long totalSites;

    @Schema(description = "Total count of chargers", example = "268")
    private Long totalChargers;

    @Schema(description = "Total count of connectors", example = "512")
    private Long totalConnectors;

    @Schema(description = "Total sessions count for summary block", example = "4820")
    private Long summaryTotalSessions;

    // Performance Summary Block
    @Schema(description = "Top performing site by revenue")
    private PerformanceResponse topPerformer;

    @Schema(description = "Lowest performing site by revenue")
    private PerformanceResponse lowestPerformer;

}
