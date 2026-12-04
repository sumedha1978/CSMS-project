package com.cstech.cms.dto.analytics;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Schema(description = "Hourly health trend response")
public class HealthTrendHourlyResponse {
    @Schema(description = "ISO offset timestamp", example = "2024-06-01T12:00:00+05:30")
    private String timestamp;
    
    @Schema(description = "Average health score for the hour", example = "92.3")
    private Double healthScore;
}
