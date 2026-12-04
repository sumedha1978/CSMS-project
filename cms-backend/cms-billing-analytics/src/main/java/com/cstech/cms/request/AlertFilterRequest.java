package com.cstech.cms.request;

import com.cstech.cms.enums.AlertSeverity;
import com.cstech.cms.enums.AlertType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "Request object for filtering and paginating alerts")
public class AlertFilterRequest {

    @Schema(description = "Filter by specific alert ID", example = "1")
    private Long id;

    @Schema(description = "Filter by charger ID", example = "CHR-001")
    private String chargerId;

    @Schema(description = "Filter by connector ID", example = "1")
    private Integer connectorId;

    @Schema(description = "Filter by transaction ID", example = "1001")
    private Integer transactionId;

    @Schema(description = "Filter by alert types")
    private List<AlertType> types;

    @Schema(description = "Filter by alert severity")
    @Enumerated(EnumType.STRING)
    private AlertSeverity severity;

    @Schema(description = "Filter by resolution status", example = "false")
    private Boolean resolved;

    // Date filters
    @Schema(description = "Start date for alert creation (ISO-8601)")
    private LocalDateTime startDate;

    @Schema(description = "End date for alert creation (ISO-8601)")
    private LocalDateTime endDate;

    @Schema(description = "Start date for alert resolution (ISO-8601)")
    private LocalDateTime startResolvedAt;

    @Schema(description = "End date for alert resolution (ISO-8601)")
    private LocalDateTime endResolvedAt;

    // Search
    @Schema(description = "Keyword search across message and codes", example = "OverVoltage")
    private String keyword;

    @Schema(description = "Search by resolution reason", example = "Rebooted")
    private String resolvedReason;

    // Pagination
    @Min(value = 0, message = "page must be greater than or equal to 0")
    @Schema(description = "Zero-based page index", example = "0")
    private Integer page = 0;

    @Min(value = 1, message = "size must be greater than or equal to 1")
    @Max(value = 100, message = "size must be less than or equal to 100")
    @Schema(description = "Number of records per page", example = "10")
    private Integer size = 10;

    // Sorting
    @Size(max = 50, message = "sortBy must be at most 50 characters")
    @Schema(description = "Field to sort by", example = "createdAt")
    private String sortBy = "createdAt";

    @Pattern(regexp = "(?i)ASC|DESC", message = "sortDirection must be ASC or DESC")
    @Schema(description = "Sort direction", example = "DESC", allowableValues = {"ASC", "DESC"})
    private String sortDirection = "DESC";

    @AssertTrue(message = "startDate must be before or equal to endDate")
    public boolean isCreatedAtRangeValid() {
        return startDate == null || endDate == null || !startDate.isAfter(endDate);
    }

    @AssertTrue(message = "startResolvedAt must be before or equal to endResolvedAt")
    public boolean isResolvedAtRangeValid() {
        return startResolvedAt == null || endResolvedAt == null || !startResolvedAt.isAfter(endResolvedAt);
    }
}
