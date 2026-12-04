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
@Schema(description = "Health vs Revenue graph data")
public class HealthVsRevenueResponse {

    @Schema(description = "Site ID", example = "1")
    private Long siteId;

    @Schema(description = "Site Name", example = "Main Site")
    private String siteName;

    @Schema(description = "Site health score", example = "95.0")
    private Double healthScore;

    @Schema(description = "Total revenue for the site", example = "500.0")
    private BigDecimal revenue;

    @Schema(description = "Site health status", example = "HEALTHY")
    private String status;
}
