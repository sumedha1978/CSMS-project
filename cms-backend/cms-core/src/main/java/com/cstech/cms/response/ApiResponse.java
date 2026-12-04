package com.cstech.cms.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Schema(description = "Standard API response wrapper")
public class ApiResponse <T> {
    @Schema(description = "The actual data payload")
    T data;

    @Schema(description = "List of status or error messages")
    private List<ResponseMessage> message;

    @Schema(description = "Indicates whether the operation was successful", example = "true")
    private boolean status;
}
