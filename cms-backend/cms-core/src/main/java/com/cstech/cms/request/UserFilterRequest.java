package com.cstech.cms.request;

import com.cstech.cms.enums.Role;
import com.cstech.cms.enums.UserStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "Request object for filtering and paginating system users")
public class UserFilterRequest {

    @Schema(description = "Filter by specific user ID", example = "1")
    private Long id;

    @Schema(description = "Filter by exact email", example = "admin@example.com")
    private String email;

    @Schema(description = "Filter by exact phone number", example = "+919876543210")
    private String phoneNumber;

    @Schema(description = "Filter by user role")
    private Role role;

    @Schema(description = "Filter by user account status")
    private UserStatus userStatus;

    // Search
    @Schema(description = "Keyword search across name, email, and phone", example = "John")
    private String keyword;

    // Pagination
    @Schema(description = "Zero-based page index", example = "0")
    private Integer page = 0;

    @Schema(description = "Number of records per page", example = "10")
    private Integer size = 10;

    // Sorting
    @Schema(description = "Field to sort by", example = "id")
    private String sortBy = "id";

    @Schema(description = "Sort direction", example = "DESC", allowableValues = {"ASC", "DESC"})
    private String sortDirection = "DESC";
}