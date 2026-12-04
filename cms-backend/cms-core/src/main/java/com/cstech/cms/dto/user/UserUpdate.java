package com.cstech.cms.dto.user;

import com.cstech.cms.enums.Role;
import com.cstech.cms.enums.UserStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "Request object for updating user details")
public class UserUpdate {


    @Size(min = 2, max = 50, message = "Name must be between 2 and 50 characters")
    @Schema(description = "User's full name", example = "John Doe")
    private String name;

    @Pattern(
            regexp = "^(\\+\\d{1,3}[- ]?)?\\d{10}$",
            message = "Phone number must be valid"
    )
    @Schema(description = "User's phone number", example = "+919876543210")
    private String phoneNumber;

    @Schema(description = "User's account status", allowableValues = {"ACTIVE", "INACTIVE", "DELETED"})
    private UserStatus userStatus;

    @Schema(description = "User's role", allowableValues = {"ADMIN", "MANAGER", "ENGINEER", "CUSTOMER"})
    private Role role;

    @Schema(description = "ID of the company the user belongs to", example = "1")
    private Long companyId;
}
