package com.cstech.cms.dto.analytics;

import com.cstech.cms.enums.AlertType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Top issue response")
public class TopIssueResponse {

    @Schema(description = "Error code or short name of the issue", example = "WebSocketDisconnected")
    private String errorCode;

    @Schema(description = "Number of occurrences", example = "45")
    private Long count;

    @Schema(description = "Type of the alert", example = "CHARGER")
    private AlertType type;

    @Schema(description = "Common cause or description of the issue", example = "Network instability at site")
    private String cause;

    @Schema(description = "Number of sites affected by this issue", example = "3")
    private Long affectedSitesCount;

    @Schema(description = "Name of the issue", example = "Emergency Stop")
    private String issue;

    @Schema(description = "Severity of the issue (CRITICAL, WARNING, INFO)", example = "CRITICAL")
    private String severity;

    @Schema(description = "Health impact score penalty", example = "-25.0")
    private Double healthImpact;

    // Calculation details exposed for debugging and tuning
    private Double baseImpact;
    private Double frequencyMultiplier;
    private Double scopeMultiplier;
    private Double durationMultiplier;
    private Long totalChargers;
    private Long affectedChargersCount;
    private Double affectedChargersPercentage;
    private Long activeDurationMinutes;
    private LocalDateTime firstOccurrence;
    private LocalDateTime latestOccurrence;
    private Boolean resolved;
    private LocalDateTime latestResolvedAt;

    public TopIssueResponse(String errorCode, Long count, AlertType type, String cause, Long affectedSitesCount) {
        this.errorCode = errorCode;
        this.count = count;
        this.type = type;
        this.cause = cause;
        this.affectedSitesCount = affectedSitesCount;
    }

    public TopIssueResponse(String errorCode, Long count, AlertType type, String cause, Long affectedSitesCount,
                            Long affectedChargersCount, LocalDateTime firstOccurrence, LocalDateTime latestOccurrence) {
        this.errorCode = errorCode;
        this.count = count;
        this.type = type;
        this.cause = cause;
        this.affectedSitesCount = affectedSitesCount;
        this.affectedChargersCount = affectedChargersCount;
        this.firstOccurrence = firstOccurrence;
        this.latestOccurrence = latestOccurrence;
        this.resolved = false;
        this.latestResolvedAt = null;
    }

    public TopIssueResponse(String errorCode, Long count, AlertType type, String cause, Long affectedSitesCount,
                            Long affectedChargersCount, LocalDateTime firstOccurrence, LocalDateTime latestOccurrence,
                            Boolean resolved, LocalDateTime latestResolvedAt) {
        this.errorCode = errorCode;
        this.count = count;
        this.type = type;
        this.cause = cause;
        this.affectedSitesCount = affectedSitesCount;
        this.affectedChargersCount = affectedChargersCount;
        this.firstOccurrence = firstOccurrence;
        this.latestOccurrence = latestOccurrence;
        this.resolved = resolved;
        this.latestResolvedAt = latestResolvedAt;
    }
}

