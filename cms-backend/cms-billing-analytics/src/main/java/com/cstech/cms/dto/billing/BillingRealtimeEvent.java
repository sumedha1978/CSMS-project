package com.cstech.cms.dto.billing;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Real-time WebSocket event payload for billing & revenue intelligence sections")
public class BillingRealtimeEvent {

    @Schema(description = "Section name (REVENUE_SUMMARY, SITE_REVENUE_SHARE, HIERARCHY_TREE, HIERARCHY_DETAILS)", example = "REVENUE_SUMMARY")
    private String section;

    @Schema(description = "Event name (BILLING_SUMMARY_UPDATED, SITE_REVENUE_SHARE_UPDATED, HIERARCHY_TREE_UPDATED, HIERARCHY_DETAILS_UPDATED)", example = "BILLING_SUMMARY_UPDATED")
    private String eventName;

    @Schema(description = "ISO-8601 Timestamp when the event was published", example = "2026-07-23T17:15:00Z")
    private String timestamp;

    @Schema(description = "Tenant Company ID associated with this event update", example = "1")
    private Long companyId;

    @Schema(description = "Optional Site ID filter if event is specific to a site", example = "101")
    private Long siteId;

    @Schema(description = "Section response payload matching REST API structure")
    private Object data;
}
