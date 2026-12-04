package com.cstech.cms.response;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FreezePricingResponse {

    private Long snapshotId;

    private Long tariffPlanId;

    private Integer tariffPlanVersion;

    private Long timeSlotId;

    private BigDecimal finalRatePerKwh;

    private String currency;

    private String pricingSource;

    private LocalDateTime quotedAt;
}
