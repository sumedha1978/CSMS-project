package com.cstech.cms.request;

import com.cstech.cms.enums.SiteOperatorType;
import com.cstech.cms.enums.SiteStatus;
import com.cstech.cms.enums.SiteType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Request to filter sites")
public class SiteFilterRequest {

    @Schema(description = "Filter by site name", example = "Pune")
    private String siteName;

    @Schema(description = "Filter by site code", example = "PUNE")
    private String siteCode;

    @Schema(description = "Filter by site type", example = "PUBLIC")
    private SiteType siteType;

    @Schema(description = "Filter by operator type", example = "CPO")
    private SiteOperatorType operatorType;

    @Schema(description = "Filter by city", example = "Pune")
    private String city;

    @Schema(description = "Filter by state", example = "Maharashtra")
    private String state;

    @Schema(description = "Filter by country", example = "India")
    private String country;

    @Schema(description = "Filter by site status", example = "ACTIVE")
    private SiteStatus status;

    @Schema(description = "Number of days for historical data (0 for today, 7, 15, 30, or null for all time)", example = "7")
    private Integer days;

    @Schema(description = "Start date for historical data range (yyyy-MM-dd). Overrides days when used with endDate.", example = "2026-07-01")
    private LocalDate startDate;

    @Schema(description = "End date for historical data range (yyyy-MM-dd). Overrides days when used with startDate.", example = "2026-07-10")
    private LocalDate endDate;
}
