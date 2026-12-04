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
@Schema(description = "Response containing charger details")
public class ChargerResponse {

    @Schema(description = "Unique ID of the charger", example = "CHR-001")
    private String chargerId;

    @Schema(description = "Vendor of the charger", example = "Delta")
    private String vendor;

    @Schema(description = "Model of the charger", example = "DC Fast Charger")
    private String model;

    @Schema(description = "Whether the charger is enabled", example = "true")
    private Boolean enabled;

    @Schema(description = "Current state of the charger", example = "AVAILABLE")
    private ChargerState state;

    @Schema(description = "Current connection status of the charger", example = "ONLINE")
    private ConnectionStatus connectionStatus;

    @Schema(description = "Timestamp of the last heartbeat received", example = "2023-10-27T10:15:30")
    private LocalDateTime lastHeartbeat;

    @Schema(description = "Serial number of the charger point", example = "CP-123456")
    private String chargerPointSerialNumber;

    @Schema(description = "Integrated Circuit Card Identifier", example = "89012345678901234567")
    private String iccid;

    @Schema(description = "Capacity of the charger in kW", example = "50.0")
    private Double capacityKw;

    @Schema(description = "Authentication token for the charger", example = "uuid-token-string")
    private String authToken;

    @Schema(description = "ID of the company this charger belongs to")
    private Long companyId;

    @Schema(description = "ID of the site this charger belongs to")
    private Long siteId;
}
