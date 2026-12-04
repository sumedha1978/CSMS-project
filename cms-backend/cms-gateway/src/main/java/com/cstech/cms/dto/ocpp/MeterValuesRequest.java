package com.cstech.cms.dto.ocpp;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@Schema(description = "OCPP MeterValues request from a charging station")
public class MeterValuesRequest {

    @Schema(description = "Identifier of the connector", example = "1")
    private Integer connectorId;

    @Schema(description = "Identifier of the transaction", example = "1001")
    private Integer transactionId;

    @Schema(description = "List of meter value readings")
    private List<MeterValue> meterValue;

    @AllArgsConstructor
    @NoArgsConstructor
    @Getter
    @Setter
    @Schema(description = "A set of readings at a specific point in time")
    public static class MeterValue {
        @Schema(description = "Timestamp of the readings", example = "2023-10-27T10:15:30Z")
        private String timestamp;

        @Schema(description = "List of individual samples taken at this timestamp")
        private List<SampledValue> sampledValue;
    }

    @AllArgsConstructor
    @NoArgsConstructor
    @Getter
    @Setter
    @Schema(description = "A single sample (e.g., current, voltage, energy)")
    public static class SampledValue {
        @Schema(description = "The raw value recorded", example = "5000")
        private String value;

        @Schema(description = "Context of the reading", example = "Sample.Periodic")
        private String context;   // Sample.Periodic

        @Schema(description = "Format of the value", example = "Raw")
        private String format;    // JSON

        @Schema(description = "Measurand type", example = "Energy.Active.Import.Register")
        private String measurand; // Energy.Active.Import.Register

        @Schema(description = "Phase of the reading", example = "L1")
        private String phase;     // L1, L2, L3

        @Schema(description = "Unit of the reading", example = "Wh")
        private String unit;      // Wh
    }
}
