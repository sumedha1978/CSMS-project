package com.cstech.cms.dto.analytics;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Site utilization heatmap data point mapping day of week, hour of day, and date")
public class SiteUtilizationHeatmapResponse {

    @Schema(description = "Date associated with the day of the week in the selected timezone", example = "2026-06-25")
    private LocalDate date;

    @Schema(description = "Day of the week (e.g. MONDAY)", example = "MONDAY")
    private String dayOfWeek;

    @Schema(description = "Hour of the day (0-23)", example = "10")
    private Integer hour;

    @Schema(description = "Average utilization percentage (0-100)", example = "78.2")
    private Double utilization;
}
