package com.cstech.cms.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@Schema(
        name = "PricingQuoteRequest",
        description = "Request to evaluate or freeze pricing for a charging session",
        example = """
                {
                  "siteId": 10,
                  "locationId": 5,
                  "transactionId": 1001,
                  "sessionStart": "2026-07-13T15:00:00",
                  "customerId": 500,
                  "membershipTier": "GOLD",
                  "activeSessions": 3,
                  "utilizationPercent": 75.0
                }
                """
)
public class PricingQuoteRequest {
    @NotNull(message = "Site ID is required")
    @Positive(message = "Site ID must be positive")
    @Schema(description = "ID of the charging site", example = "10", requiredMode = Schema.RequiredMode.REQUIRED)
    private Long siteId;

    @Positive(message = "Location ID must be positive")
    @Schema(description = "Optional ID of the location/region", example = "5")
    private Long locationId;

    @Positive(message = "Transaction ID must be positive")
    @Schema(description = "Optional transaction ID generated for the session", example = "1001")
    private Integer transactionId;

    @NotNull(message = "Session start timestamp is required")
    @Schema(description = "Timestamp when the charging session starts", example = "2026-07-13T15:00:00", requiredMode = Schema.RequiredMode.REQUIRED)
    private LocalDateTime sessionStart;

    @Positive(message = "Customer ID must be positive")
    @Schema(description = "Optional customer ID running the session", example = "500")
    private Long customerId;

    @Schema(description = "Optional membership tier used for campaign resolution", example = "GOLD")
    private String membershipTier;

    @PositiveOrZero(message = "Active session count must be positive or zero")
    @Schema(description = "Optional current count of active sessions at the site for surge resolution", example = "3")
    private Integer activeSessions;

    @DecimalMin(value = "0.0", message = "Utilization percentage cannot be negative")
    @DecimalMax(value = "100.0", message = "Utilization percentage cannot exceed 100%")
    @Schema(description = "Optional current utilization percentage (0 to 100) of the site for surge resolution", example = "75.0")
    private java.math.BigDecimal utilizationPercent;
}
