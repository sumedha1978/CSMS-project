package com.cstech.cms.dto.analytics;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Schema(description = "Daily health trend response")
public class HealthTrendDailyResponse {
    @Schema(description = "Trend date", example = "2024-06-01")
    private LocalDate date;
    
    @Schema(description = "Average health score for the day", example = "95.5")
    private Double healthScore;
}
