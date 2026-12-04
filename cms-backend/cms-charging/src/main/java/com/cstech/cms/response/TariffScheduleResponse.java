package com.cstech.cms.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TariffScheduleResponse {

    private Long id;
    private Long companyId;
    private Long siteId;
    private String name;
    private LocalTime startTime;
    private LocalTime endTime;
    private BigDecimal ratePerKwh;
    private BigDecimal maxChargingPowerKw;
    private Integer priority;
    private Boolean enabled;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
