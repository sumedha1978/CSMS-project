package com.cstech.cms.dto.customer;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Schema(description = "DTO for registering a new customer")
public class CustomerCreate {

    @NotBlank(message = "First name is required")
    @Size(max = 50, message = "First name must not exceed 50 characters")
    @Schema(description = "Customer's first name", example = "John", requiredMode = Schema.RequiredMode.REQUIRED)
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(max = 50, message = "Last name must not exceed 50 characters")
    @Schema(description = "Customer's last name", example = "Doe", requiredMode = Schema.RequiredMode.REQUIRED)
    private String lastName;

    @Email(message = "Email should be valid")
    @NotBlank(message = "Email is required")
    @Size(max = 100, message = "Email must not exceed 100 characters")
    @Schema(description = "Customer's email address", example = "john.doe@example.com", requiredMode = Schema.RequiredMode.REQUIRED)
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 8, max = 64, message = "Password must be between 8 and 64 characters")
    @Pattern(
            regexp = "^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=!]).*$",
            message = "Password must contain at least one digit, one lowercase, one uppercase, and one special character"
    )
    @Schema(description = "Customer's password (min 8 chars, mixed case, digit, special char)", example = "Password@123", requiredMode = Schema.RequiredMode.REQUIRED)
    private String password;

    @Pattern(
            regexp = "^(\\+\\d{1,3}[- ]?)?\\d{10}$",
            message = "Phone number must be valid"
    )
    @Schema(description = "Customer's phone number", example = "+919876543210")
    private String phoneNumber;

    @Size(max = 255, message = "Address must not exceed 255 characters")
    @Schema(description = "Customer's street address", example = "123 Main St")
    private String address;

    @Size(max = 100, message = "City must not exceed 100 characters")
    @Schema(description = "Customer's city", example = "Mumbai")
    private String city;

    @Size(max = 100, message = "State must not exceed 100 characters")
    @Schema(description = "Customer's state/province", example = "Maharashtra")
    private String state;

    @Pattern(
            regexp = "^[0-9]{5,10}$",
            message = "Postal code must be between 5 and 10 digits"
    )
    @Schema(description = "Customer's postal/ZIP code", example = "400001")
    private String postalCode;

    @Size(max = 100, message = "Country must not exceed 100 characters")
    @Schema(description = "Customer's country", example = "India")
    private String country;

    @Schema(description = "ID of the company the customer belongs to. Required when SUPER_ADMIN creates a customer.", example = "1")
    private Long companyId;
}


