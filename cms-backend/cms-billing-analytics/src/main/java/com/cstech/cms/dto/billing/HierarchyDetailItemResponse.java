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
@Schema(description = "Hierarchy Detail Table Item Response")
public class HierarchyDetailItemResponse {

    @Schema(description = "Level type (State, City, Site, Charger, Connector)", example = "Site")
    private String level;

    @Schema(description = "Unique node identifier", example = "site_101")
    private String nodeId;

    @Schema(description = "Display name", example = "BKC")
    private String name;

    @Schema(description = "State name", example = "Maharashtra")
    private String state;

    @Schema(description = "City name", example = "Pune")
    private String city;

    @Schema(description = "Location / City name alias", example = "Pune")
    private String location;

    @Schema(description = "Associated Site ID", example = "101")
    private Long siteId;

    @Schema(description = "Associated Site Name", example = "BKC")
    private String siteName;

    @Schema(description = "Associated Charger ID", example = "BKC-CH-01")
    private String chargerId;

    @Schema(description = "Associated Connector ID", example = "1")
    private Integer connectorId;

    @Schema(description = "Total revenue generated", example = "280000.00")
    private BigDecimal revenue;

    @Schema(description = "Total energy consumed in kWh", example = "4100.00")
    private Double energyConsumedKwh;

    @Schema(description = "Total energy consumed in MWh", example = "4.10")
    private Double energyConsumedMwh;

    @Schema(description = "Total charging sessions count", example = "980")
    private Long sessions;

    @Schema(description = "Average revenue per session", example = "285.00")
    private BigDecimal avgRevenuePerSession;

    @Schema(description = "Growth percentage compared to previous period", example = "15.1")
    private Double growth;

    @Schema(description = "Count of chargers under this item", example = "20")
    private Long chargers;

    @Schema(description = "Count of connectors under this item", example = "40")
    private Long connectors;
}
