package com.cstech.cms.response;

import com.cstech.cms.enums.PeakPowerAction;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PeakPowerPolicyResponse {

    private Long id;

    private Long companyId;

    private Long siteId;

    private String siteName;

    private BigDecimal maxPowerW;

    private PeakPowerAction action;

    private Boolean enabled;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}