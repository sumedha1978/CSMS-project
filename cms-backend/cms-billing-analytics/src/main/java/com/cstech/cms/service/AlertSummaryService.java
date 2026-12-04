package com.cstech.cms.service;

import com.cstech.cms.response.CompanyAlertSummaryResponse;
import com.cstech.cms.response.SiteAlertSummaryResponse;

public interface AlertSummaryService {
    SiteAlertSummaryResponse getSummaryBySite(Long siteId);
    CompanyAlertSummaryResponse getSummaryByCompany();
}
