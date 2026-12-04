package com.cstech.cms.response;


import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Response representing a pricing plan (tariff plan)")
public class PricingPlanResponse {

    @Schema(description = "Unique ID of the pricing plan", example = "1")
    private Long id;

    @Schema(description = "Name of the pricing plan", example = "Standard Corporate Plan")
    private String name;

    @Schema(description = "Base rate per kWh charged under this plan", example = "15.50")
    private BigDecimal baseRatePerKwh;

    @Schema(description = "Currency of the pricing rates", example = "INR")
    private String currency;

    @Schema(description = "Flag indicating if the pricing plan is active", example = "true")
    private Boolean active;

    @Schema(description = "Timestamp from when the plan is effective", example = "2026-07-20T00:00:00")
    private LocalDateTime effectiveFrom;

    @Schema(description = "Timestamp until when the plan is effective", example = "2026-12-31T23:59:59")
    private LocalDateTime effectiveTo;

    @Schema(description = "Version of the pricing plan", example = "1")
    private Integer version;
}

