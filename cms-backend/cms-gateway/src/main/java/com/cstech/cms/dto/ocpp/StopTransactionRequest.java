package com.cstech.cms.dto.ocpp;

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
@Schema(description = "Request to stop a charging transaction")
public class StopTransactionRequest {

    @Schema(description = "The transaction identifier", example = "12345")
    private Integer transactionId;

    @Schema(description = "The idTag of the user stopping the transaction", example = "TAG001")
    private String idTag;

    @Schema(description = "Meter value at the stop of the transaction in Wh", example = "1500")
    private Integer meterStop;

    @Schema(description = "Timestamp when the transaction stopped", example = "2023-10-27T11:00:00Z")
    private String timestamp;

    @Schema(description = "Reason for stopping the transaction", example = "EVDisconnected")
    private String reason;

    @Schema(description = "Transaction data collected during the session")
    private List<MeterValuesRequest.MeterValue> transactionData;
}
