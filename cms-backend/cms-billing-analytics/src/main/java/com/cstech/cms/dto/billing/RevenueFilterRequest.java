package com.cstech.cms.dto.billing;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Filter request payload for revenue intelligence analytics and summaries")
public class RevenueFilterRequest {

    @Schema(description = "Optional site ID filter", example = "101")
    private Long siteId;

    @Builder.Default
    @Schema(description = "Number of days for historical range (default 30)", example = "30")
    private Integer days = 30;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    @Schema(description = "Start date (yyyy-MM-dd)", example = "2026-07-01")
    private LocalDate startDate;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    @Schema(description = "End date (yyyy-MM-dd)", example = "2026-07-07")
    private LocalDate endDate;

    @Schema(description = "Timezone string", example = "Asia/Kolkata")
    private String timezone;

    @Builder.Default
    @Schema(description = "Page number for pagination (zero-based)", example = "0")
    private Integer page = 0;

    @Builder.Default
    @Schema(description = "Page size for pagination", example = "10")
    private Integer size = 10;
}
