package com.cstech.cms.dto.analytics;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Health overview statistics for the gauge widget")
public class HealthOverviewResponse {

    @Schema(description = "Overall health score", example = "68.0")
    private Double healthScore;

    @Schema(description = "Health status (EXCELLENT, GOOD, WARNING, CRITICAL)", example = "CRITICAL")
    private String status;

    @Schema(description = "Count of active unresolved critical alerts", example = "2")
    private Long criticalAlerts;

    @Schema(description = "Count of active unresolved warning alerts", example = "3")
    private Long warningAlerts;

    @Schema(description = "Total count of active unresolved alerts", example = "5")
    private Long totalAlerts;

    @Schema(description = "List of actionable recommendations based on active issues", example = "[\"Resolve charger faults\", \"Reduce offline duration\"]")
    private List<String> recommendations;
}
