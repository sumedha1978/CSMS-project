package com.cstech.cms.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Summary of alerts for all chargers at a specific site")
public class SiteAlertSummaryResponse {
    @Schema(description = "Unique ID of the site", example = "1")
    private Long siteId;

    @Schema(description = "Number of chargers at this site currently having active alerts", example = "2")
    private Integer affectedChargersCount;

    @Schema(description = "List of alert summaries per charger")
    private List<ChargerAlertSummaryResponse> chargers;
}
