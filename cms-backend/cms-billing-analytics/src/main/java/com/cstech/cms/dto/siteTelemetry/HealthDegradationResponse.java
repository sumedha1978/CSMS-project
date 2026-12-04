package com.cstech.cms.dto.siteTelemetry;

import com.cstech.cms.enums.HealthDegradationReason;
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
@Schema(description = "Health degradation response")
public class HealthDegradationResponse {

    @Schema(description = "Site ID", example = "1")
    private Long siteId;

    @Schema(description = "Site name", example = "Airport South Terminal")
    private String siteName;

    @Schema(description = "Previous health score", example = "92.0")
    private Double previousHealthScore;

    @Schema(description = "Current health score", example = "61.0")
    private Double currentHealthScore;

    @Schema(description = "Health drop percentage", example = "31.0")
    private Double healthDropPercentage;

    @Schema(description = "Degradation reason", example = "CHARGER_FAULTED")
    private HealthDegradationReason reason;

    @Schema(description = "Event timestamp", example = "2024-06-01T10:00:00Z")
    private Instant createdAt;
}