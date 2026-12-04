package com.cstech.cms.dto.dashboard;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class EnergyKpiHourlyResponse {
    private String timestamp;
    private Double energyValue;
}
