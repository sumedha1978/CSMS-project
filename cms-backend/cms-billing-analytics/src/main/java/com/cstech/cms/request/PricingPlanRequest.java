package com.cstech.cms.request;

import com.cstech.cms.validation.EffectiveDateRange;
import com.cstech.cms.validation.ValidEffectiveDates;
import com.cstech.cms.validation.ValidScopeAssignment;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@ValidEffectiveDates
@Schema(
        name = "PricingPlanRequest",
        description = "Request to create or update tariff plan for tenant pricing rules",
        example = """
                {
                  "name": "Peak Surge Summer Plan",
                  "baseRatePerKwh": 10.0,
                  "currency": "INR",
                  "effectiveFrom": "2026-07-20T00:00:00",
                  "effectiveTo": "2027-12-31T23:59:59",
                  "active": true
                }
                """
)
public class PricingPlanRequest implements EffectiveDateRange {
    @NotBlank(message = "Plan name cannot be blank")
    @Size(min = 1, max = 100, message = "Plan name must be between 1 and 100 characters")
    @Schema(description = "Name of the pricing plan", example = "Peak Surge Summer Plan", requiredMode = Schema.RequiredMode.REQUIRED)
    private String name;

    @NotNull(message = "Base rate per kWh is required")
    @Positive(message = "Base rate per kWh must be greater than zero")
    @Schema(description = "Base rate per kWh for charging in this plan", example = "0.35", requiredMode = Schema.RequiredMode.REQUIRED)
    private BigDecimal baseRatePerKwh;

    @NotBlank(message = "Currency cannot be blank")
    @Pattern(regexp = "^[A-Z]{3}$", message = "Currency must be a 3-letter ISO-4217 uppercase code")
    @Schema(description = "Three-letter currency code", example = "USD", requiredMode = Schema.RequiredMode.REQUIRED)
    private String currency;

    @NotNull(message = "Effective from timestamp is required")
    @Schema(description = "Timestamp from when the plan becomes effective", example = "2026-07-13T00:00:00", requiredMode = Schema.RequiredMode.REQUIRED)
    private LocalDateTime effectiveFrom;

    @Schema(description = "Timestamp until when the plan is effective", example = "2026-12-31T23:59:59")
    private LocalDateTime effectiveTo;

    @NotNull(message = "Active state is required")
    @Schema(description = "Whether the pricing plan is active", example = "true", requiredMode = Schema.RequiredMode.REQUIRED)
    private Boolean active = true;
}
