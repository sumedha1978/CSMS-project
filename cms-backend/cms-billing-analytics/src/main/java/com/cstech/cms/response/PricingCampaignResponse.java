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
@Schema(description = "Response representing a pricing promotional campaign")
public class PricingCampaignResponse {

    @Schema(description = "Unique ID of the pricing campaign", example = "1")
    private Long id;

    @Schema(description = "Name of the promotional campaign", example = "Summer Super Saver")
    private String name;

    @Schema(description = "Site ID associated with this campaign (optional)", example = "10", nullable = true)
    private Long siteId;

    @Schema(description = "Location ID associated with this campaign (optional)", example = "5", nullable = true)
    private Long locationId;

    @Schema(description = "Customer ID associated with this campaign (optional)", example = "101", nullable = true)
    private Long customerId;

    @Schema(description = "Membership tier target (optional)", example = "GOLD", nullable = true)
    private String membershipTier;

    @Schema(description = "Percentage discount applied (e.g. 10.0 for 10% off)", example = "10.0", nullable = true)
    private BigDecimal percentDiscount;

    @Schema(description = "Flat rate discount per kWh (e.g. 0.50 for $0.50 off per kWh)", example = "0.50", nullable = true)
    private BigDecimal flatDiscountPerKwh;

    @Schema(description = "Timestamp when the campaign starts", example = "2026-06-01T00:00:00")
    private LocalDateTime startsAt;

    @Schema(description = "Timestamp when the campaign ends", example = "2026-08-31T23:59:59")
    private LocalDateTime endsAt;

    @Schema(description = "Flag indicating if the campaign is active", example = "true")
    private Boolean active;

    @Schema(description = "Priority of the campaign (higher value resolves conflict)", example = "2")
    private Integer priority;
}
