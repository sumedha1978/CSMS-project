package com.cstech.cms.dto.user;


import com.cstech.cms.enums.Role;
import com.cstech.cms.enums.UserStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Setter
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "Response object containing user profile details")
public class UserResponse {

    @Schema(description = "Unique user identifier", example = "1")
    private Long id;

    @Schema(description = "User's full name", example = "John Doe")
    private String name;

    @Schema(description = "User's email address", example = "johndoe@example.com")
    private String email;

    @Schema(description = "User's role", allowableValues = {"ADMIN", "MANAGER", "ENGINEER", "CUSTOMER"})
    private Role role;

    @Schema(description = "Account status", allowableValues = {"ACTIVE", "INACTIVE", "DELETED"})
    private UserStatus userStatus;

    @Schema(description = "User's phone number", example = "+919876543210")
    private String phoneNumber;

    @Schema(description = "ID of the company this user belongs to")
    private Long companyId;

}
