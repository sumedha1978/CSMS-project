package com.cstech.cms.response;

import com.cstech.cms.enums.PricingScope;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Response representing a pricing plan assignment to a site, company, or customer")
public class PricingAssignmentResponse {

    @Schema(description = "Unique ID of the pricing assignment", example = "1")
    private Long id;

    @Schema(description = "Company identifier associated with the pricing assignment", example = "1")
    private Long companyId;

    @Schema(description = "ID of the associated tariff plan", example = "10")
    private Long tariffPlanId;

    @Schema(description = "Scope of the pricing assignment", example = "SITE")
    private PricingScope scope;

    @Schema(description = "ID corresponding to the selected scope (siteId, companyId, or customerId)", example = "100")
    private Long scopeId;

    @Schema(description = "Flag indicating if the assignment is currently active", example = "true")
    private Boolean active;

    @Schema(description = "Timestamp from when the assignment is effective", example = "2026-07-20T00:00:00")
    private LocalDateTime effectiveFrom;

    @Schema(description = "Timestamp until when the assignment is effective", example = "2026-12-31T23:59:59")
    private LocalDateTime effectiveTo;

    @Schema(description = "Priority of this assignment when resolving conflict (higher value means higher priority)", example = "1")
    private Integer priority;

    @Schema(description = "Timestamp when the pricing assignment was created", example = "2026-07-20T14:22:00")
    private LocalDateTime createdAt;
}
