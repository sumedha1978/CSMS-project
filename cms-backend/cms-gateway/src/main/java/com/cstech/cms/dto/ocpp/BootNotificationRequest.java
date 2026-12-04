package com.cstech.cms.dto.ocpp;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
@Schema(description = "OCPP BootNotification request from a charging station")
public class BootNotificationRequest {

    @NotBlank
    @Schema(description = "Vendor of the charge point", example = "VendorX")
    private String chargePointVendor;

    @NotBlank
    @Schema(description = "Model of the charge point", example = "ModelY")
    private String chargePointModel;

    @Schema(description = "Serial number of the charge point", example = "SN12345")
    private String chargePointSerialNumber;

    @Schema(description = "Firmware version of the charge point", example = "v1.0.0")
    private String firmwareVersion;

    @Schema(description = "ICCID of the SIM card", example = "89012345678901234567")
    private String iccid;

    @Schema(description = "IMSI of the SIM card", example = "123456789012345")
    private String imsi;

    @Schema(description = "Type of the meter", example = "Digital")
    private String meterType;

    @Schema(description = "Serial number of the meter", example = "MET123")
    private String meterSerialNumber;
}