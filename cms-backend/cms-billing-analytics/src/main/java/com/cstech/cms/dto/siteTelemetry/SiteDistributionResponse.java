package com.cstech.cms.dto.siteTelemetry;

import com.cstech.cms.enums.ChargerState;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Site charger distribution response")
public class SiteDistributionResponse {

    @Schema(description = "Site ID", example = "1")
    private Long siteId;

    @Schema(description = "Site name", example = "Airport South Terminal")
    private String siteName;

    @Schema(description = "Charger ID", example = "CHARGER_001")
    private String chargerId;

    @Schema(description = "Latitude", example = "18.5204")
    private Double latitude;

    @Schema(description = "Longitude", example = "73.8567")
    private Double longitude;

    @Schema(description = "Current charger state", example = "AVAILABLE")
    private ChargerState chargerState;
}