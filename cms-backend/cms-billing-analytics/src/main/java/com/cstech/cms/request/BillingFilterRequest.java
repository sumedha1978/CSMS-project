package com.cstech.cms.request;

import com.cstech.cms.enums.BillingStatus;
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

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "Request object for filtering and paginating billing records")
public class BillingFilterRequest {

    @Schema(description = "Filter by customer ID", example = "1")
    private Long customerId;

    @Schema(description = "Filter by transaction ID", example = "1001")
    private Integer transactionId;

    @Schema(description = "Filter by billing status")
    private BillingStatus status;

    @Schema(description = "Start date for billing (ISO-8601)")
    private LocalDateTime startDate;

    @Schema(description = "End date for billing (ISO-8601)")
    private LocalDateTime endDate;

    @Schema(description = "Minimum amount", example = "10.0")
    private Double minAmount;

    @Schema(description = "Maximum amount", example = "1000.0")
    private Double maxAmount;

    @Schema(description = "Keyword search across transaction ID and customer details", example = "1001")
    private String keyword;

    @Min(value = 0)
    private Integer page = 0;

    @Min(value = 1)
    @Max(value = 100)
    private Integer size = 10;

    @Size(max = 50)
    private String sortBy = "billedAt";

    @Pattern(regexp = "(?i)ASC|DESC")
    private String sortDirection = "DESC";

    @AssertTrue(message = "startDate must be before or equal to endDate")
    public boolean isDateRangeValid() {
        return startDate == null || endDate == null || !startDate.isAfter(endDate);
    }
}
