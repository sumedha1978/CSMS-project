package com.cstech.cms.dto.billing;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Set;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "WebSocket subscription request payload for billing intelligence client sessions")
public class BillingSubscriptionRequest {

    public enum Action {
        SUBSCRIBE, UNSUBSCRIBE, REFRESH
    }

    @Schema(description = "Subscription action (SUBSCRIBE, UNSUBSCRIBE, REFRESH)", example = "SUBSCRIBE")
    private Action action;

    @Schema(description = "Set of sections to subscribe/unsubscribe (REVENUE_SUMMARY, SITE_REVENUE_SHARE, HIERARCHY_TREE, HIERARCHY_DETAILS)")
    private Set<String> sections;

    @Schema(description = "Optional site ID filter for live section updates", example = "101")
    private Long siteId;
}
