package com.cstech.cms.response;

import com.fasterxml.jackson.annotation.JsonInclude;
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
@Schema(description = "Single message detail in API response")
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ResponseMessage {

    @Schema(description = "Target field name for validation error", example = "currency")
    private String field;

    @Schema(description = "Descriptive message string", example = "Operation successful")
    private String message;

    public ResponseMessage(String message) {
        this.message = message;
    }


}
