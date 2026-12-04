package com.cstech.cms.response;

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
@Schema(description = "Response representing a surge pricing rule based on site utilization")
public class SurgePricingRuleResponse {

    @Schema(description = "Unique ID of the surge pricing rule", example = "1")
    private Long id;

    @Schema(description = "ID of the associated tariff plan", example = "10")
    private Long tariffPlanId;

    @Schema(description = "Minimum utilization percentage threshold to trigger surge pricing", example = "80.0")
    private BigDecimal minUtilizationPercent;

    @Schema(description = "Minimum number of active sessions to trigger surge pricing", example = "5")
    private Integer minActiveSessions;

    @Schema(description = "Multiplier applied to the base rate during surge pricing", example = "1.5")
    private BigDecimal multiplier;

    @Schema(description = "Flag indicating if this surge pricing rule is enabled", example = "true")
    private Boolean enabled;
}
