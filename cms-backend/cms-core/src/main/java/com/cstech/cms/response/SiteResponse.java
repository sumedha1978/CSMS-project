package com.cstech.cms.response;


import com.cstech.cms.enums.SiteOperatorType;
import com.cstech.cms.enums.SiteStatus;
import com.cstech.cms.enums.SiteType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Setter
@Getter
@Builder
@Schema(description = "Response object for Site details")
public class SiteResponse {

    @Schema(description = "Internal ID of the site", example = "1")
    private Long id;

    @Schema(description = "ID of the company the site belongs to", example = "1")
    private Long companyId;

    @Schema(description = "Name of the site", example = "Pune Central Station")
    private String siteName;

    @Schema(description = "Unique code for the site", example = "PUNE_CENTRAL_01")
    private String siteCode;

    @Schema(description = "Type of the site", example = "PUBLIC")
    private SiteType siteType;

    @Schema(description = "Operator type of the site", example = "CPO")
    private SiteOperatorType operatorType;

    @Schema(description = "Current status of the site", example = "ACTIVE")
    private SiteStatus status;

    @Schema(description = "Description of the site", example = "Primary charging station in Pune central")
    private String description;

    @Schema(description = "Name of the primary contact person", example = "John Doe")
    private String primaryContactName;

    @Schema(description = "Email address for contact", example = "john.doe@example.com")
    private String emailAddress;

    @Schema(description = "Phone number for contact", example = "+919876543210")
    private String phoneNumber;

    @Schema(description = "Alternative contact number", example = "+919876543211")
    private String alternativeContact;

    @Schema(description = "Address details of the site")
    private AddressResponse address;

    @Schema(description = "Timezone of the site", example = "Asia/Kolkata")
    private String timezone;

    @Schema(description = "Currency used at the site", example = "INR")
    private String currency;

    @Schema(description = "Timestamp when the site was created", example = "2023-10-01T10:00:00Z")
    private Instant createdAt;

    @Schema(description = "Timestamp when the site was last updated", example = "2023-10-01T10:00:00Z")
    private Instant updatedAt;

    @Schema(description = "Whether the site is deleted", example = "false")
    private Boolean isDeleted;

    @Schema(description = "Timestamp when the site was deleted", example = "2023-10-01T10:00:00Z")
    private Instant deletedAt;
}
