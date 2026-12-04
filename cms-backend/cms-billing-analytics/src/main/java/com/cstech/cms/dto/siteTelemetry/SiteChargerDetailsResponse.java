package com.cstech.cms.dto.siteTelemetry;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Site level grouping of chargers and their connectors")
public class SiteChargerDetailsResponse {

    @Schema(description = "Site identifier")
    private Long siteId;

    @Schema(description = "Name of the site")
    private String siteName;

    @Schema(description = "List of chargers belonging to this site that match the filter")
    private List<ChargerDetailsResponse> chargers;
}
