package com.cstech.cms.dto.customer;

import com.cstech.cms.enums.CustomerStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Schema(description = "Customer profile information response")
public class CustomerResponse {
    @Schema(description = "Unique identifier of the customer", example = "1")
    private Long id;

    @Schema(description = "Customer's first name", example = "John")
    private String firstName;

    @Schema(description = "Customer's last name", example = "Doe")
    private String lastName;

    @Schema(description = "Customer's email address", example = "john.doe@example.com")
    private String email;

    @Schema(description = "Customer's phone number", example = "+919876543210")
    private String phoneNumber;

    @Schema(description = "Customer's street address", example = "123 Main St")
    private String address;

    @Schema(description = "Customer's city", example = "Mumbai")
    private String city;

    @Schema(description = "Customer's state", example = "Maharashtra")
    private String state;

    @Schema(description = "Customer's postal code", example = "400001")
    private String postalCode;

    @Schema(description = "Customer's country", example = "India")
    private String country;

    @Schema(description = "Timestamp when the customer registered")
    private LocalDateTime registrationDate;

    @Schema(description = "Current status of the customer account")
    private CustomerStatus status;

    @Schema(description = "ID of the company this customer belongs to")
    private Long companyId;
}
