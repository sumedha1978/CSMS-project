package com.cstech.cms.dto.ocpp;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "A group of meter readings taken at the same timestamp")
public class GroupedMeterValues {

    @Schema(description = "Timestamp when the samples were recorded")
    private LocalDateTime timestamp;

    @Schema(description = "Unique ID of the charger", example = "CHR-001")
    private String chargerId;

    @Schema(description = "Transaction identifier", example = "1001")
    private Integer transactionId;

    @Schema(description = "Connector identifier", example = "1")
    private Integer connectorId;

    @Schema(description = "List of individual samples (Energy, Power, etc.)")
    private List<MeterValueSampleDTO> samples;

    @Setter
    @Getter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @Schema(description = "A single measurement sample (e.g., Energy or Power)")
    public static class MeterValueSampleDTO {
        @Schema(description = "Type of measurement", example = "Energy.Active.Import.Register")
        private String measurand;

        @Schema(description = "Raw value recorded", example = "5000")
        private String value;

        @Schema(description = "Unit of measurement", example = "Wh")
        private String unit;

        @Schema(description = "Calculated energy in Wh", example = "5000.0")
        private BigDecimal energyWh;

        @Schema(description = "Calculated power in W", example = "11000.0")
        private BigDecimal powerW;

        @Schema(description = "Phase associated with the reading", example = "L1")
        private String phase;

        @Schema(description = "Context of the reading", example = "Sample.Periodic")
        private String context;

        @Schema(description = "Format of the value", example = "Raw")
        private String format;
    }
}
