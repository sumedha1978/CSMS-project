package com.cstech.cms.dto.charger;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
@Schema(description = "Request to register a new charger")
public class ChargerCreateRequest {

    @NotBlank(message = "Charger ID is required")
    @Size(max = 100, message = "Charger ID must be <= 100 chars")
    @Schema(description = "Unique ID for the charger", example = "CHR-001")
    private String chargerId;

    @Schema(description = "Vendor of the charger", example = "Delta")
    @Size(max = 100, message = "Vendor must be <= 100 chars")
    private String vendor;

    @Schema(description = "Model of the charger", example = "DC Fast Charger")
    @Size(max = 100, message = "Model must be <= 100 chars")
    private String model;

    @Schema(description = "Serial number of the charger point", example = "CP-123456")
    private String chargePointSerialNumber;

    @Schema(description = "Integrated Circuit Card Identifier", example = "89012345678901234567")
    private String iccid;

    @Schema(description = "Capacity of the charger in kW", example = "50.0")
    @DecimalMax(value = "1000.0", message = "Capacity too large")
    private Double capacityKw;

    @Schema(description = "Whether the charger is enabled", example = "true")
    private Boolean enabled = true;

    @Schema(description = "ID of the company the charger belongs to. Required when SUPER_ADMIN registers a charger.", example = "1")
    private Long companyId;

    @NotNull(message = "Site ID is required")
    @Schema(description = "ID of the site the charger belongs to", example = "10")
    private Long siteId;

}
