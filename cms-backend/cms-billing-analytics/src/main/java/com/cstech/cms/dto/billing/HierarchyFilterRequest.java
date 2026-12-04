package com.cstech.cms.dto.billing;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Filter request for hierarchy tree and details")
public class HierarchyFilterRequest {

    @Schema(description = "State filter (e.g. Maharashtra, Karnataka, Delhi)", example = "Maharashtra")
    private String state;

    @Schema(description = "City filter (e.g. Pune, Mumbai, Bengaluru)", example = "Pune")
    private String city;

    @Schema(description = "Location / City filter alias", example = "Pune")
    private String location;

    @Schema(description = "Site ID filter", example = "101")
    private Long siteId;

    @Schema(description = "Charger ID filter", example = "BKC-CH-01")
    private String chargerId;

    @Schema(description = "Connector ID filter", example = "1")
    private Integer connectorId;

    @Schema(description = "Hierarchy level filter (STATE, CITY, SITE, CHARGER, CONNECTOR, ALL)", example = "ALL")
    private String level;

    @Schema(description = "Search keyword for hierarchy nodes or details", example = "BKC")
    private String search;

    @Schema(description = "Number of days for historical range (default 30)", example = "30")
    private Integer days;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    @Schema(description = "Start date (yyyy-MM-dd)", example = "2026-07-01")
    private LocalDate startDate;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    @Schema(description = "End date (yyyy-MM-dd)", example = "2026-07-07")
    private LocalDate endDate;

    @Schema(description = "Timezone string", example = "Asia/Kolkata")
    private String timezone;

    @Schema(description = "Page number (zero-based)", example = "0")
    private Integer page;

    @Schema(description = "Page size", example = "5")
    private Integer size;

    @Schema(description = "Sort field (revenue, name, sessions, energy, growth)", example = "revenue")
    private String sortBy;

    @Schema(description = "Sort direction (asc, desc)", example = "desc")
    private String sortOrder;

    /**
     * Helper to get resolved city either from city or location field
     */
    public String getResolvedCity() {
        if (city != null && !city.isBlank()) {
            return city.trim();
        }
        if (location != null && !location.isBlank()) {
            return location.trim();
        }
        return null;
    }
}
