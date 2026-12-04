package com.cstech.cms.request;

import com.cstech.cms.enums.CustomerStatus;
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

@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "Request object for filtering and paginating customers")
public class CustomerFilterRequest {

    @Schema(description = "Filter by specific customer ID", example = "1")
    private Long id;

    @Schema(description = "Filter by exact email", example = "john@example.com")
    private String email;

    @Schema(description = "Filter by exact phone number", example = "+919876543210")
    private String phoneNumber;

    @Schema(description = "Filter by first name (partial match supported)", example = "John")
    private String firstName;

    @Schema(description = "Filter by last name (partial match supported)", example = "Doe")
    private String lastName;

    @Schema(description = "Filter by physical address", example = "123 Main St")
    private String address;

    @Schema(description = "Filter by postal/ZIP code", example = "400001")
    private String postalCode;

    @Schema(description = "Filter by city", example = "Mumbai")
    private String city;

    @Schema(description = "Filter by state/province", example = "Maharashtra")
    private String state;

    @Schema(description = "Filter by country", example = "India")
    private String country;

    @Schema(description = "Filter by customer account status")
    @Enumerated(EnumType.STRING)
    private CustomerStatus status;

    // Date filter
    @Schema(description = "Start date for registration range (ISO-8601)")
    private LocalDateTime startDate;

    @Schema(description = "End date for registration range (ISO-8601)")
    private LocalDateTime endDate;

    // Search
    @Schema(description = "Keyword search across name, email, phone, and address", example = "John")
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
    @Schema(description = "Field to sort by", example = "registrationDate")
    private String sortBy = "registrationDate";

    @Pattern(regexp = "(?i)ASC|DESC", message = "sortDirection must be ASC or DESC")
    @Schema(description = "Sort direction", example = "DESC", allowableValues = {"ASC", "DESC"})
    private String sortDirection = "DESC";

    @AssertTrue(message = "startDate must be before or equal to endDate")
    public boolean isDateRangeValid() {
        return startDate == null || endDate == null || !startDate.isAfter(endDate);
    }
}
