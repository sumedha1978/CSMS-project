package com.cstech.cms.request;

import com.cstech.cms.enums.SiteOperatorType;
import com.cstech.cms.enums.SiteStatus;
import com.cstech.cms.enums.SiteType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Setter
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Request to create a new site")
public class CreateSiteRequest {

    @NotBlank(message = "Site name is required")
    @Schema(description = "Name of the site", example = "Pune Central Station")
    private String siteName;

    @NotBlank(message = "Site code is required")
    @Pattern(
            regexp = "^[A-Z0-9_-]+$",
            message = "Site code can contain uppercase letters, numbers, underscore and hyphen only"
    )
    @Schema(description = "Unique code for the site", example = "PUNE_CENTRAL_01")
    private String siteCode;

    @NotNull(message = "Site type is required")
    @Schema(description = "Type of the site", example = "PUBLIC")
    private SiteType siteType;

    @NotNull(message = "Operator type is required")
    @Schema(description = "Operator type of the site", example = "CPO")
    private SiteOperatorType operatorType;

    @Schema(description = "Initial status of the site", example = "ACTIVE")
    private SiteStatus status;

    @Schema(description = "Description of the site", example = "Primary charging station in Pune central")
    private String description;

    @NotBlank(message = "Primary contact name is required")
    @Schema(description = "Name of the primary contact person", example = "John Doe")
    private String primaryContactName;

    @NotBlank(message = "Email address is required")
    @Email(message = "Invalid email format")
    @Schema(description = "Email address for contact", example = "john.doe@example.com")
    private String emailAddress;

    @NotBlank(message = "Phone number is required")
    @Pattern(
            regexp = "^[+]?[0-9]{10,15}$",
            message = "Invalid phone number"
    )
    @Schema(description = "Phone number for contact", example = "+919876543210")
    private String phoneNumber;

    @Pattern(
            regexp = "^[+]?[0-9]{10,15}$",
            message = "Invalid alternative contact number"
    )
    @Schema(description = "Alternative contact number", example = "+919876543211")
    private String alternativeContact;

    @Valid
    @NotNull(message = "Address is required")
    @Schema(description = "Address details of the site")
    private AddressRequest address;

    @NotBlank(message = "Timezone is required")
    @Schema(description = "Timezone of the site", example = "Asia/Kolkata")
    private String timezone;

    @NotBlank(message = "Currency is required")
    @Pattern(
            regexp = "^[A-Z]{3}$",
            message = "Currency must be ISO format (INR, USD)"
    )
    @Schema(description = "Currency used at the site", example = "INR")
    private String currency;
}
