package com.cstech.cms.service;

import com.cstech.cms.context.TenantContext;
import com.cstech.cms.exception.CustomException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

@Service
public class SiteAccessService {

    public void validateAndSetCurrentSite(Long siteId) {
        if (siteId == null) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "siteId is required");
        }
        TenantContext.setCurrentSite(siteId);
    }
}
