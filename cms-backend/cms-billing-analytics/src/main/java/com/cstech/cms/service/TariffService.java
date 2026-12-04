package com.cstech.cms.service;

import com.cstech.cms.request.TariffScheduleRequest;
import com.cstech.cms.response.TariffScheduleResponse;

import java.math.BigDecimal;
import java.util.List;

public interface TariffService {
    void updateRate(BigDecimal ratePerKwh);
    void updateRate(Long companyId, BigDecimal ratePerKwh);
    BigDecimal getActiveRatePerKwh();
    BigDecimal getActiveRatePerKwhForSite(Long siteId);

    // Tariff Schedule Management
    TariffScheduleResponse saveSchedule(TariffScheduleRequest request);
    List<TariffScheduleResponse> getSchedulesBySite(Long siteId);
    void deleteSchedule(Long id);
}
