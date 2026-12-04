package com.cstech.cms.dto.dashboard;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "Energy KPI response")
public class EnergyKpiResponse {
    @Schema(description = "KPI date", example = "2024-06-01")
    private LocalDate date;
    
    @Schema(description = "Energy value in kWh", example = "45.5")
    private Double energyValue;
}
