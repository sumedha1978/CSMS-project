package com.cstech.cms.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Builder
@Schema(description = "Response containing resolved quote details and frozen snapshot ID")
public class PricingQuoteResponse {
    @Schema(description = "ID of the generated immutable PricingSnapshot record", example = "5001")
    private final Long snapshotId;

    @Schema(description = "ID of the resolved tariff plan", example = "1")
    private final Long tariffPlanId;

    @Schema(description = "Version of the resolved tariff plan", example = "1")
    private final Integer tariffPlanVersion;

    @Schema(description = "ID of the resolved time slot rule, if any", example = "12")
    private final Long timeSlotId;

    @Schema(description = "Calculated final rate per kWh after time-slot, surge, and campaign adjustments", example = "0.485")
    private final BigDecimal finalRatePerKwh;

    @Schema(description = "Currency of the rate", example = "USD")
    private final String currency;

    @Schema(description = "Pricing calculation source/method (e.g. DYNAMIC, LEGACY_FALLBACK)", example = "DYNAMIC")
    private final String pricingSource;

    @Schema(description = "Timestamp when the quote was generated", example = "2026-07-13T15:00:00")
    private final LocalDateTime quotedAt;
}
