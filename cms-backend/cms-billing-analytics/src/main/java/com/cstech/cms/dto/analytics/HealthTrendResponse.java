package com.cstech.cms.dto.analytics;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Site health trend response point")
public class HealthTrendResponse {

    @Schema(description = "Snapshot timestamp", example = "2024-06-01T12:00:00Z")
    private Instant timestamp;

    @Schema(description = "Health score at this point in time", example = "92.5")
    private Double healthScore;
}
