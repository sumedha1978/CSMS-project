package com.cstech.cms.dto.analytics;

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
@Schema(description = "Summary of active and resolved alerts count for a site")
public class SiteAlertsSummaryResponse {

    @Schema(description = "Unique ID of the site", example = "1")
    private Long siteId;

    @Schema(description = "Name of the site", example = "Downtown Charging Station")
    private String siteName;

    @Schema(description = "Count of active CRITICAL alerts", example = "2")
    private Long criticalCount;

    @Schema(description = "Count of active WARNING alerts", example = "5")
    private Long warningCount;

    @Schema(description = "Count of resolved alerts", example = "10")
    private Long resolvedCount;

    @Schema(description = "Count of all active alerts", example = "7")
    private Long activeCount;
}
