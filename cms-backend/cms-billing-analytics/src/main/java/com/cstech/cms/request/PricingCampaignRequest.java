package com.cstech.cms.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@Schema(
        name = "PricingCampaignRequest",
        description = "Request to create or update pricing campaign",
        example = """
                {
                  "name": "Summer Holiday Discount",
                  "siteId": 101,
                  "locationId": 202,
                  "customerId": 303,
                  "membershipTier": "GOLD",
                  "percentDiscount": 10.0,
                  "flatDiscountPerKwh": 0.05,
                  "startsAt": "2026-07-13T00:00:00",
                  "endsAt": "2026-08-31T23:59:59",
                  "active": true,
                  "priority": 1
                }
                """
)
@com.cstech.cms.validation.ValidCampaign
public class PricingCampaignRequest {
    @NotBlank(message = "Campaign name cannot be blank")
    @Size(min = 1, max = 150, message = "Campaign name must be between 1 and 150 characters")
    @Schema(description = "Name of the campaign", example = "Summer Holiday Discount", requiredMode = Schema.RequiredMode.REQUIRED)
    private String name;

    @Positive(message = "Site ID must be positive")
    @Schema(description = "Optional site ID targeting this campaign", example = "101")
    private Long siteId;

    @Positive(message = "Location ID must be positive")
    @Schema(description = "Optional location ID targeting this campaign", example = "202")
    private Long locationId;

    @Positive(message = "Customer ID must be positive")
    @Schema(description = "Optional customer ID eligible for this campaign", example = "303")
    private Long customerId;

    @Schema(description = "Optional membership tier eligible for this campaign", example = "GOLD")
    private String membershipTier;

    @DecimalMin(value = "0.0", message = "Percentage discount cannot be negative")
    @DecimalMax(value = "100.0", message = "Percentage discount cannot exceed 100%")
    @Schema(description = "Percentage discount (e.g. 10.0 for 10%)", example = "10.00")
    private BigDecimal percentDiscount;

    @DecimalMin(value = "0.0", message = "Flat discount per kWh cannot be negative")
    @Schema(description = "Flat-rate discount per kWh", example = "0.05")
    private BigDecimal flatDiscountPerKwh;

    @NotNull(message = "Campaign start timestamp is required")
    @Schema(description = "Campaign start date/time", example = "2026-07-13T00:00:00", requiredMode = Schema.RequiredMode.REQUIRED)
    private LocalDateTime startsAt;

    @Schema(description = "Campaign end date/time", example = "2026-08-31T23:59:59")
    private LocalDateTime endsAt;

    @NotNull(message = "Active state is required")
    @Schema(description = "Whether the campaign is active", example = "true", requiredMode = Schema.RequiredMode.REQUIRED)
    private Boolean active = true;

    @NotNull(message = "Priority is required")
    @PositiveOrZero(message = "Priority must be positive or zero")
    @Schema(description = "Priority of the campaign", example = "1", requiredMode = Schema.RequiredMode.REQUIRED)
    private Integer priority = 0;
}
