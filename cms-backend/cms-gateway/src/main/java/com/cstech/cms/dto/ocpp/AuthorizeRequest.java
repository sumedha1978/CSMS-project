package com.cstech.cms.dto.ocpp;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "Request to authorize an idTag")
public class AuthorizeRequest {

    @NotBlank
    @Schema(description = "The identifier that needs to be authorized", example = "TAG001")
    private String idTag;

}
