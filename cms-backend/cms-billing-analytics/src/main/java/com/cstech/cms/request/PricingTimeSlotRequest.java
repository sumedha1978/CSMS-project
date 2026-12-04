package com.cstech.cms.request;

import com.cstech.cms.enums.DayType;
import com.cstech.cms.validation.ValidTimeSlot;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalTime;

@Getter
@Setter
@ValidTimeSlot
@Schema(
        name = "PricingTimeSlotRequest",
        description = "Request to create or update tariff time slot rule",
        example = """
                {
                  "dayType": "WEEKDAY",
                  "startTime": "08:00:00",
                  "endTime": "17:59:59",
                  "ratePerKwh": 0.45,
                  "priority": 5,
                  "enabled": true
                }
                """
)
public class PricingTimeSlotRequest {
    @NotNull(message = "Day type is required")
    @Schema(description = "Type of day when this slot applies (e.g. WEEKDAY, WEEKEND, ALL)", example = "WEEKDAY", requiredMode = Schema.RequiredMode.REQUIRED)
    private DayType dayType;

    @NotNull(message = "Start time is required")
    @Schema(description = "Start time of the slot (HH:mm:ss)", example = "08:00:00", requiredMode = Schema.RequiredMode.REQUIRED)
    private LocalTime startTime;

    @NotNull(message = "End time is required")
    @Schema(description = "End time of the slot (HH:mm:ss)", example = "17:59:59", requiredMode = Schema.RequiredMode.REQUIRED)
    private LocalTime endTime;

    @NotNull(message = "Rate per kWh is required")
    @Positive(message = "Rate per kWh must be greater than zero")
    @Schema(description = "Specific rate per kWh applicable during this slot", example = "0.45", requiredMode = Schema.RequiredMode.REQUIRED)
    private BigDecimal ratePerKwh;

    @NotNull(message = "Priority is required")
    @PositiveOrZero(message = "Priority must be positive or zero")
    @Schema(description = "Priority level for overlapping slots (higher is evaluated first)", example = "5", requiredMode = Schema.RequiredMode.REQUIRED)
    private Integer priority = 0;

    @NotNull(message = "Enabled state is required")
    @Schema(description = "Whether this time slot rule is enabled", example = "true", requiredMode = Schema.RequiredMode.REQUIRED)
    private Boolean enabled = true;
}
