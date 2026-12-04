package com.cstech.cms.dto.analytics;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Schema(description = "Hourly health vs revenue response")
public class HealthVsRevenueHourlyResponse {
    @Schema(description = "ISO offset timestamp", example = "2024-06-01T12:00:00+05:30")
    private String timestamp;
    
    @Schema(description = "Average health score for this hour", example = "92.3")
    private Double healthScore;
    
    @Schema(description = "Total revenue for this hour", example = "45.00")
    private BigDecimal revenue;

    @Schema(description = "Health status of this hour", example = "HEALTHY")
    private String status;
}
