package com.cstech.cms.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CompanyAlertSummaryResponse {
    private Long companyId;
    private Integer totalAffectedChargersCount;
    private Long criticalCount;
    private Long warningCount;
    private Long resolvedCount;
    private Long activeCount;
}
