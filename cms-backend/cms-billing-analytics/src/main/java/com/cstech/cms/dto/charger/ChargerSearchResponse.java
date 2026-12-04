package com.cstech.cms.dto.charger;

import com.cstech.cms.enums.ChargerState;
import com.cstech.cms.enums.ConnectionStatus;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
@Schema(description = "Summary response for charger search")
public class ChargerSearchResponse {

    @Schema(description = "Unique identifier of the charger", example = "CHR-001")
    private String chargerId;

    @Schema(description = "Vendor of the charger", example = "Delta")
    private String vendor;

    @Schema(description = "Model of the charger", example = "DC Fast Charger")
    private String model;

    @Schema(description = "Whether the charger is enabled", example = "true")
    private Boolean enabled;

    @Schema(description = "Whether the charger is registered in the system", example = "true")
    private Boolean registered;

    @Schema(description = "Current operational state of the charger")
    private ChargerState state;

    @Schema(description = "Current connection status")
    private ConnectionStatus connectionStatus;

    @Schema(description = "Timestamp of the last heartbeat")
    private LocalDateTime lastHeartbeat;

    @Schema(description = "Serial number of the charger point", example = "SN123")
    private String chargerPointSerialNumber;

    @Schema(description = "ICCID of the SIM card", example = "8901...")
    private String iccid;

    @Schema(description = "Capacity of the charger in kW", example = "50.0")
    private Double capacityKw;

    @Schema(description = "ID of the company this charger belongs to")
    private Long companyId;

    @Schema(description = "ID of the site this charger belongs to")
    private Long siteId;
}
