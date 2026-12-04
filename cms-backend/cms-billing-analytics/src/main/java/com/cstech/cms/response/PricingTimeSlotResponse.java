package com.cstech.cms.response;

import com.cstech.cms.enums.DayType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Response representing a specific time slot pricing detail under a tariff plan")
public class PricingTimeSlotResponse {

    @Schema(description = "Unique ID of the pricing time slot", example = "1")
    private Long id;

    @Schema(description = "ID of the associated tariff plan", example = "10")
    private Long tariffPlanId;

    @Schema(description = "Type of day for which this slot applies", example = "WEEKDAY")
    private DayType dayType;

    @Schema(description = "Start time of the slot", example = "08:00:00")
    private LocalTime startTime;

    @Schema(description = "End time of the slot", example = "18:00:00")
    private LocalTime endTime;

    @Schema(description = "Rate charged per kWh during this slot", example = "12.00")
    private BigDecimal ratePerKwh;

    @Schema(description = "Priority of this time slot rule", example = "1")
    private Integer priority;

    @Schema(description = "Flag indicating if this slot pricing is enabled", example = "true")
    private Boolean enabled;

    @Schema(description = "Timestamp when the time slot was created", example = "2026-07-20T14:22:00")
    private LocalDateTime createdAt;
}
