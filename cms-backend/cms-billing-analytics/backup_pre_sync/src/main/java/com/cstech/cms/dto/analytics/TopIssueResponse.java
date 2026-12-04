package com.cstech.cms.dto.analytics;

import com.cstech.cms.enums.AlertType;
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
@Schema(description = "Top issue response")
public class TopIssueResponse {

    @Schema(description = "Error code or short name of the issue", example = "WebSocketDisconnected")
    private String errorCode;

    @Schema(description = "Number of occurrences", example = "45")
    private Long count;

    @Schema(description = "Type of the alert", example = "CHARGER")
    private AlertType type;

    @Schema(description = "Common cause or description of the issue", example = "Network instability at site")
    private String cause;

    @Schema(description = "Number of sites affected by this issue", example = "3")
    private Long affectedSitesCount;
}

