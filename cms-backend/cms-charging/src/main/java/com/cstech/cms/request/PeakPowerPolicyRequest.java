package com.cstech.cms.request;

import com.cstech.cms.enums.PeakPowerAction;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Request for creating or updating a site's peak-power policy")
public class PeakPowerPolicyRequest {

    @NotNull(message = "Site ID is required")
    @Schema(description = "Identifier of the site governed by the policy", example = "101", requiredMode = Schema.RequiredMode.REQUIRED)
    private Long siteId;

    @NotNull(message = "Maximum power is required")
    @DecimalMin(value = "1", message = "Power must be greater than zero")
    @Schema(description = "Maximum site power allowed in watts", example = "100000", minimum = "1",
            requiredMode = Schema.RequiredMode.REQUIRED)
    private BigDecimal maxPowerW;

    @NotNull(message = "Action is required")
    @Schema(description = "Action taken when the site exceeds the configured power limit",
            example = "REJECT_NEW_SESSION",
            allowableValues = {"ALERT_ONLY", "REJECT_NEW_SESSION", "STOP_OLDEST_SESSION", "REDUCE_EXISTING_SESSIONS"},
            requiredMode = Schema.RequiredMode.REQUIRED)
    private PeakPowerAction action;

    @Schema(description = "Whether the peak-power policy is active", example = "true", defaultValue = "true")
    private Boolean enabled = true;
}
