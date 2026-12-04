package com.cstech.cms.request;

import com.cstech.cms.enums.SiteOperatorType;
import com.cstech.cms.enums.SiteStatus;
import com.cstech.cms.enums.SiteType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Setter
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Request to update an existing site")
public class UpdateSiteRequest {

    @Schema(description = "Name of the site", example = "Pune Central Station Updated")
    private String siteName;

    @Pattern(
            regexp = "^[A-Z0-9_-]+$",
            message = "Invalid site code"
    )
    @Schema(description = "Unique code for the site", example = "PUNE_CENTRAL_01")
    private String siteCode;

    @Schema(description = "Type of the site", example = "PUBLIC")
    private SiteType siteType;

    @Schema(description = "Operator type of the site", example = "CPO")
    private SiteOperatorType operatorType;

    @Schema(description = "Status of the site", example = "ACTIVE")
    private SiteStatus status;

    @Schema(description = "Description of the site", example = "Updated description")
    private String description;

    @Schema(description = "Name of the primary contact person", example = "Jane Doe")
    private String primaryContactName;

    @Email(message = "Invalid email format")
    @Schema(description = "Email address for contact", example = "jane.doe@example.com")
    private String emailAddress;

    @Pattern(
            regexp = "^[+]?[0-9]{10,15}$",
            message = "Invalid phone number"
    )
    @Schema(description = "Phone number for contact", example = "+919876543222")
    private String phoneNumber;

    @Pattern(
            regexp = "^[+]?[0-9]{10,15}$",
            message = "Invalid alternative contact"
    )
    @Schema(description = "Alternative contact number", example = "+919876543223")
    private String alternativeContact;

    @Valid
    @Schema(description = "Address details of the site")
    private AddressRequest address;

    @Schema(description = "Timezone of the site", example = "Asia/Kolkata")
    private String timezone;

    @Pattern(
            regexp = "^[A-Z]{3}$",
            message = "Currency must be ISO code"
    )
    @Schema(description = "Currency used at the site", example = "INR")
    private String currency;

    @Schema(description = "Whether the site is deleted", example = "false")
    private Boolean isDeleted;

    @Schema(description = "Timestamp when the site was deleted", example = "2023-10-01T10:00:00Z")
    private Instant deletedAt;

}
