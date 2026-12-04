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
@Schema(description = "Overall summary of alerts for the company")
public class CompanyAlertSummaryResponse {
    @Schema(description = "Company identifier", example = "1")
    private Long companyId;

    @Schema(description = "Total number of affected chargers in the company", example = "5")
    private Integer totalAffectedChargersCount;

    @Schema(description = "Total count of critical alerts", example = "2")
    private Long criticalCount;

    @Schema(description = "Total count of warning alerts", example = "3")
    private Long warningCount;

    @Schema(description = "Total count of resolved alerts", example = "10")
    private Long resolvedCount;

    @Schema(description = "Total count of active alerts", example = "5")
    private Long activeCount;
}
