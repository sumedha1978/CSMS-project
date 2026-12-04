package com.cstech.cms.dto.siteTelemetry;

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
@Schema(description = "Site health ranking response")
public class SiteHealthRankingResponse {

    @Schema(description = "Site ID", example = "1")
    private Long siteId;

    @Schema(description = "Site name", example = "Airport South Terminal")
    private String siteName;

    @Schema(description = "Health score", example = "92.1")
    private Double healthScore;

    @Schema(description = "Current site status", example = "HEALTHY")
    private String status;
}