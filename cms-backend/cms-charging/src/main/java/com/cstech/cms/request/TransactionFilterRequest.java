package com.cstech.cms.request;

import com.cstech.cms.enums.TransactionState;
import io.swagger.v3.oas.annotations.media.Schema;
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

@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "Request object for filtering and paginating charging transactions")
public class TransactionFilterRequest {

    @Schema(description = "Filter by charger ID", example = "CHR-001")
    private String chargerId;

    @Schema(description = "Filter by site ID", example = "1")
    private Long siteId;

    @Schema(description = "Filter by connector ID", example = "1")
    private Integer connectorId;

    @Schema(description = "Filter by transaction ID", example = "1001")
    private Integer transactionId;

    @Schema(description = "Filter by customer ID", example = "1")
    private Long customerId;

    @Schema(description = "Filter by transaction state")
    private TransactionState state;

    // Time filters
    @Schema(description = "Start time range: From (ISO-8601)")
    private LocalDateTime startTimeFrom;

    @Schema(description = "Start time range: To (ISO-8601)")
    private LocalDateTime startTimeTo;

    @Schema(description = "End time range: From (ISO-8601)")
    private LocalDateTime endTimeFrom;

    @Schema(description = "End time range: To (ISO-8601)")
    private LocalDateTime endTimeTo;

    // Energy filter
    @Schema(description = "Minimum energy consumed in kWh", example = "1.0")
    private Double minEnergy;

    @Schema(description = "Maximum energy consumed in kWh", example = "100.0")
    private Double maxEnergy;

    // Search
    @Schema(description = "Keyword search across IDs and reasons", example = "EVDisconnected")
    private String keyword;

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
    @Schema(description = "Field to sort by", example = "startTime")
    private String sortBy = "startTime";

    @Pattern(regexp = "(?i)ASC|DESC", message = "sortDirection must be ASC or DESC")
    @Schema(description = "Sort direction", example = "DESC", allowableValues = {"ASC", "DESC"})
    private String sortDirection = "DESC";

    @AssertTrue(message = "startTimeFrom must be before or equal to startTimeTo")
    public boolean isStartTimeRangeValid() {
        return startTimeFrom == null || startTimeTo == null || !startTimeFrom.isAfter(startTimeTo);
    }

    @AssertTrue(message = "endTimeFrom must be before or equal to endTimeTo")
    public boolean isEndTimeRangeValid() {
        return endTimeFrom == null || endTimeTo == null || !endTimeFrom.isAfter(endTimeTo);
    }

    @AssertTrue(message = "minEnergy must be less than or equal to maxEnergy")
    public boolean isEnergyRangeValid() {
        return minEnergy == null || maxEnergy == null || minEnergy <= maxEnergy;
    }
}
