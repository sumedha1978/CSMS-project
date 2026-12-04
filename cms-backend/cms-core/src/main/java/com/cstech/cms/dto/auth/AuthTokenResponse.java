package com.cstech.cms.dto.auth;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Schema(description = "Response object containing authentication token information")
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class AuthTokenResponse {
    @Schema(description = "JWT access token for authentication")
    private String accessToken;
    
    @Schema(description = "JWT refresh token for token renewal")
    private String refreshToken;
    
    @Schema(description = "Type of token", example = "Bearer")
    private String tokenType = "Bearer";
}
