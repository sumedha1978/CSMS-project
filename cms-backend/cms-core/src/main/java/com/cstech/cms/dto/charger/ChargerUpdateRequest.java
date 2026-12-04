package com.cstech.cms.dto.charger;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.Positive;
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
@Schema(description = "Request to update charger details")
public class ChargerUpdateRequest {

    @Schema(description = "Whether the charger is enabled", example = "true")
    private Boolean enabled;

    @Schema(description = "Vendor of the charger", example = "Delta")
    @Size(max = 100, message = "Vendor must be <= 100 chars")
    private String vendor;

    @Schema(description = "Model of the charger", example = "DC Fast Charger v2")
    @Size(max = 100, message = "Model must be <= 100 chars")
    private String model;

    @Schema(description = "Capacity of the charger in kW", example = "60.0")
    @Positive(message = "Capacity must be positive")
    @DecimalMax(value = "1000.0", message = "Capacity too large")
    private Double capacityKw;

    @Schema(description = "ID of the company the charger belongs to. SUPER_ADMIN only.", example = "1")
    private Long companyId;

    @Schema(description = "ID of the site the charger belongs to", example = "10")
    private Long siteId;

}
