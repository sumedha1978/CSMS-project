package com.cstech.cms.dto.error;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.http.HttpStatus;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Standard error response for API failures")
public class ErrorResponse {
    @Schema(description = "HTTP status code", example = "BAD_REQUEST")
    private HttpStatus status;

    @Schema(description = "Detailed error message", example = "Validation failed for field 'email'")
    private String message;
}
