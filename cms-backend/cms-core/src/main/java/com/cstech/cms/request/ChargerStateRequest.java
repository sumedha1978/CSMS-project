package com.cstech.cms.request;

import com.cstech.cms.enums.ChargerState;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Schema(description = "Request object for updating the operational state of a charger")
public class ChargerStateRequest {

      @Schema(description = "Unique ID of the charger", example = "CHR-001")
      private String chargerId;

      @Schema(description = "Target state to set for the charger")
      private ChargerState chargerState;

      @Schema(description = "Optional message or reason for the state change", example = "Maintenance completed")
      private String message;

      @Schema(description = "Timestamp of the state change")
      private LocalDateTime timestamp;
}
