package com.cstech.cms.request;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Setter
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "OCPP request for setting a charging profile on a charger")
public class SetChargingProfileRequest {

    @Schema(description = "Connector to which the profile applies; use 0 for the entire charger",
            example = "1", minimum = "0")
    private Integer connectorId;

    @Schema(description = "Unique identifier of the charging profile", example = "1001", minimum = "0")
    private Integer chargingProfileId;

    @Schema(description = "Priority level of the charging profile stack", example = "1", minimum = "0")
    private Integer stackLevel;

    @Schema(description = "Purpose of the charging profile", example = "TxProfile",
            allowableValues = {"ChargePointMaxProfile", "TxDefaultProfile", "TxProfile"})
    private String chargingProfilePurpose;

    @Schema(description = "Kind of charging profile schedule", example = "Absolute",
            allowableValues = {"Absolute", "Recurring", "Relative"})
    private String chargingProfileKind;

    @Schema(description = "Unit used for the charging limit", example = "W",
            allowableValues = {"W", "A"})
    private String chargingRateUnit;

    @Schema(description = "Maximum charging limit expressed in the selected charging rate unit",
            example = "11000", minimum = "0")
    private BigDecimal limitW;
}
