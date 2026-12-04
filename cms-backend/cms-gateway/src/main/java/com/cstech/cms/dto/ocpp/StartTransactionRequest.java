package com.cstech.cms.dto.ocpp;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "Request to start a charging transaction")
public class StartTransactionRequest {

    @NotNull
    @Schema(description = "Identifier of the connector", example = "1")
    private Integer connectorId;

    @NotBlank
    @Schema(description = "The idTag of the user starting the transaction", example = "TAG001")
    private String idTag; // later → customerId

    @NotNull
    @Schema(description = "Meter value at the start of the transaction in Wh", example = "1000")
    private Integer meterStart;

    @NotNull
    @Schema(description = "Timestamp when the transaction started", example = "2023-10-27T10:00:00Z")
    private String timestamp;
}
