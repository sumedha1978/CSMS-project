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
@Schema(description = "Login response containing the access token")
public class LoginResponse {

    @Schema(
            description = "Token type",
            example = "Bearer"
    )
    private String type;

    @Schema(
            description = "Access token for subsequent API calls",
            example = "eyJhbGciOiJIUzI1NiJ9..."
    )
    private String accessToken;
}
