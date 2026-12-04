package com.cstech.cms.request;

import com.cstech.cms.enums.PricingScope;
import com.cstech.cms.validation.EffectiveDateRange;
import com.cstech.cms.validation.ValidEffectiveDates;
import com.cstech.cms.validation.ValidScopeAssignment;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@ValidEffectiveDates
@Schema(
        name = "PricingAssignmentRequest",
        description = "Request to assign tariff plan to a scope",
        example = """
                {
                  "tariffPlanId": 1,
                  "scope": "SITE",
                  "scopeId": 101,
                  "effectiveFrom": "2026-07-13T00:00:00",
                  "effectiveTo": "2026-12-31T23:59:59",
                  "priority": 10,
                  "active": true
                }
                """
)
@ValidScopeAssignment
public class PricingAssignmentRequest implements EffectiveDateRange {
    @NotNull(message = "Tariff plan ID is required")
    @Positive(message = "Tariff plan ID must be positive")
    @Schema(description = "ID of the tariff plan to assign", example = "1", requiredMode = Schema.RequiredMode.REQUIRED)
    private Long tariffPlanId;

    @NotNull(message = "Scope is required")
    @Schema(description = "Scope level of the assignment", example = "SITE", requiredMode = Schema.RequiredMode.REQUIRED)
    private PricingScope scope;

    @Positive(message = "Scope ID must be positive")
    @Schema(description = "Optional scope target ID (e.g. site ID or location ID; null for GLOBAL scope)", example = "101")
    private Long scopeId;

    @NotNull(message = "Effective from timestamp is required")
    @Schema(description = "Timestamp from when this assignment is active", example = "2026-07-13T00:00:00", requiredMode = Schema.RequiredMode.REQUIRED)
    private LocalDateTime effectiveFrom;

    @Schema(description = "Timestamp until when this assignment is active", example = "2026-12-31T23:59:59")
    private LocalDateTime effectiveTo;

    @NotNull(message = "Priority is required")
    @PositiveOrZero(message = "Priority must be positive or zero")
    @Schema(description = "Priority order of evaluation, higher values take precedence", example = "10", requiredMode = Schema.RequiredMode.REQUIRED)
    private Integer priority = 0;

    @NotNull(message = "Active state is required")
    @Schema(description = "Whether the assignment is active", example = "true", requiredMode = Schema.RequiredMode.REQUIRED)
    private Boolean active = true;
}
