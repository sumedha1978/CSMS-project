package com.cstech.cms.service;

import com.cstech.cms.response.TariffScheduleResponse;
import java.util.List;

public interface TariffService {
    List<TariffScheduleResponse> getSchedulesBySite(Long siteId);
}
