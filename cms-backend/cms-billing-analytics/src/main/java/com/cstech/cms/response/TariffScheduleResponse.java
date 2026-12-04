package com.cstech.cms.response;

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
@Schema(description = "Response representing a scheduled tariff plan rule")
public class TariffScheduleResponse {

    @Schema(description = "Unique ID of the tariff schedule", example = "1")
    private Long id;

    @Schema(description = "Company ID associated with this schedule", example = "1")
    private Long companyId;

    @Schema(description = "Site ID associated with this schedule", example = "10")
    private Long siteId;

    @Schema(description = "Name of the tariff schedule rule", example = "Night Charging Discount")
    private String name;

    @Schema(description = "Start time when this schedule becomes active", example = "22:00:00")
    private LocalTime startTime;

    @Schema(description = "End time when this schedule ceases to be active", example = "06:00:00")
    private LocalTime endTime;

    @Schema(description = "Rate charged per kWh during this schedule's active hours", example = "8.50")
    private BigDecimal ratePerKwh;

    @Schema(description = "Maximum charging power allowed under this schedule in kW (optional)", example = "50.0", nullable = true)
    private BigDecimal maxChargingPowerKw;

    @Schema(description = "Priority of this schedule rule", example = "2")
    private Integer priority;

    @Schema(description = "Flag indicating if this schedule is enabled", example = "true")
    private Boolean enabled;

    @Schema(description = "Timestamp when the schedule was created", example = "2026-07-20T14:22:00")
    private LocalDateTime createdAt;

    @Schema(description = "Timestamp when the schedule was last updated", example = "2026-07-20T14:22:00")
    private LocalDateTime updatedAt;
}
