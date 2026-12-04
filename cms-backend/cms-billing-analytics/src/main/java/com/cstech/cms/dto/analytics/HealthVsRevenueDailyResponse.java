package com.cstech.cms.dto.analytics;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Schema(description = "Daily health vs revenue response")
public class HealthVsRevenueDailyResponse {
    @Schema(description = "Date of the record", example = "2024-06-01")
    private LocalDate date;
    
    @Schema(description = "Average health score for this day", example = "95.5")
    private Double healthScore;
    
    @Schema(description = "Total revenue for this day", example = "150.25")
    private BigDecimal revenue;

    @Schema(description = "Health status of this day", example = "HEALTHY")
    private String status;
}
