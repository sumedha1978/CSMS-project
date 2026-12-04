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
@Schema(description = "Site-wise revenue breakdown and share response")
public class SiteRevenueShareResponse {

    @Schema(description = "Site ID", example = "101")
    private Long siteId;

    @Schema(description = "Site Name", example = "Pune")
    private String siteName;

    @Schema(description = "Total revenue for the site", example = "24850.00")
    private BigDecimal revenue;

    @Schema(description = "Percentage share of total revenue across sites", example = "33.8")
    private Double revenueSharePercentage;

    @Schema(description = "Total energy consumed at site in kWh", example = "4100.00")
    private Double energyConsumedKwh;

    @Schema(description = "Total energy consumed at site in MWh", example = "4.10")
    private Double energyConsumedMwh;

    @Schema(description = "Total charging sessions at site", example = "980")
    private Long totalSessions;

    @Schema(description = "Average revenue per session at site", example = "285.00")
    private BigDecimal avgRevenuePerSession;

    @Schema(description = "Count of chargers at site", example = "20")
    private Long chargersCount;

    @Schema(description = "Count of connectors at site", example = "40")
    private Long connectorsCount;
}
