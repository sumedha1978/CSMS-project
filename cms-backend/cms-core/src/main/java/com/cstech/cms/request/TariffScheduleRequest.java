package com.cstech.cms.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Request for creating or updating a time-of-use tariff schedule")
public class TariffScheduleRequest {

    @Schema(description = "Schedule identifier; omit when creating a new schedule", example = "501")
    private Long id;

    @NotNull(message = "Site ID is required")
    @Schema(description = "Identifier of the site to which the schedule applies", example = "101",
            requiredMode = Schema.RequiredMode.REQUIRED)
    private Long siteId;

    @Schema(description = "Descriptive name of the tariff schedule", example = "Off-peak night tariff")
    private String name;

    @NotNull(message = "Start time is required")
    @Schema(description = "Daily start time in ISO local-time format", example = "22:00:00", type = "string", format = "time",
            requiredMode = Schema.RequiredMode.REQUIRED)
    private LocalTime startTime;

    @NotNull(message = "End time is required")
    @Schema(description = "Daily end time in ISO local-time format", example = "06:00:00", type = "string", format = "time",
            requiredMode = Schema.RequiredMode.REQUIRED)
    private LocalTime endTime;

    @Schema(description = "Electricity rate per kWh during this schedule", example = "7.50", minimum = "0")
    private BigDecimal ratePerKwh;

    @Schema(description = "Maximum charging power allowed during this schedule in kW", example = "22.00", minimum = "0")
    private BigDecimal maxChargingPowerKw;

    @Schema(description = "Schedule priority when multiple schedules overlap", example = "1", minimum = "0")
    private Integer priority;

    @Builder.Default
    @Schema(description = "Whether the tariff schedule is active", example = "true", defaultValue = "true")
    private Boolean enabled = true;
}
