package com.cstech.cms.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Summary of alerts for a specific charger")
public class ChargerAlertSummaryResponse {
    @Schema(description = "Unique ID of the charger", example = "CHR-001")
    private String chargerId;

    @Schema(description = "Current operational status of the charger", example = "AVAILABLE")
    private String status;

    @Schema(description = "Count of active CRITICAL alerts", example = "1")
    private Long criticalCount;

    @Schema(description = "Count of active WARNING alerts", example = "2")
    private Long warningCount;

    @Schema(description = "Count of resolved alerts", example = "5")
    private Long resolvedCount;

    @Schema(description = "Count of all active (unresolved) alerts", example = "3")
    private Long activeCount;
}
