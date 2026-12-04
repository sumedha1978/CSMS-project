package com.cstech.cms.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@Schema(
        name = "SurgePricingRuleRequest",
        description = "Request to create or update surge pricing rule",
        example = """
                {
                  "tariffPlanId": 1,
                  "minUtilizationPercent": 80.0,
                  "minActiveSessions": 5,
                  "multiplier": 1.5,
                  "enabled": true
                }
                """
)
public class SurgePricingRuleRequest {
    @NotNull(message = "Tariff plan ID is required")
    @Positive(message = "Tariff plan ID must be positive")
    @Schema(description = "ID of the tariff plan to configure surge pricing on", example = "1", requiredMode = Schema.RequiredMode.REQUIRED)
    private Long tariffPlanId;

    @DecimalMin(value = "0.0", message = "Minimum utilization percentage cannot be negative")
    @DecimalMax(value = "100.0", message = "Minimum utilization percentage cannot exceed 100%")
    @Schema(description = "Minimum utilization percentage threshold (0.0 to 100.0) to trigger this rule", example = "80.00")
    private BigDecimal minUtilizationPercent;

    @PositiveOrZero(message = "Minimum active session count must be positive or zero")
    @Schema(description = "Minimum active session count threshold to trigger this rule", example = "5")
    private Integer minActiveSessions;

    @NotNull(message = "Surge multiplier is required")
    @DecimalMin(value = "1.0", message = "Surge multiplier must be greater than or equal to 1.0")
    @Schema(description = "Price multiplier to apply when thresholds are met (must be >= 1.0)", example = "1.5", requiredMode = Schema.RequiredMode.REQUIRED)
    private BigDecimal multiplier;

    @NotNull(message = "Enabled state is required")
    @Schema(description = "Whether this surge pricing rule is enabled", example = "true", requiredMode = Schema.RequiredMode.REQUIRED)
    private Boolean enabled = true;
}
