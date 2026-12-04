package com.cstech.cms.dto.ocpp;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@Schema(description = "Response to a Heartbeat message from the charge point")
public class HeartbeatResponse {
    @Schema(description = "Current system time on the CMS", example = "2023-10-27T10:15:30.123Z")
    private String currentTime;
}
