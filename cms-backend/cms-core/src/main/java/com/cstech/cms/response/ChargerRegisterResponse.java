package com.cstech.cms.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Schema(description = "Response after successful charger registration")
public class ChargerRegisterResponse {

    @Schema(description = "Unique ID of the registered charger", example = "CHR-001")
    private String chargerId;

    @Schema(description = "Authentication token for the charger (returned only once)", example = "uuid-token-string")
    private String authToken;
}
