package com.cstech.cms.dto.vehicle;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VehicleResponse {
    private Long id;
    private String brand;
    private String model;
    private String segment;
    private String acConnector;
    private String dcConnector;
    private String nativeVoltageRange;
    private String market;
    private String vehicleType;
}
