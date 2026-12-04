package com.cstech.cms.service;

import com.cstech.cms.context.TenantContext;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.repository.SiteRepository;
import com.cstech.cms.utility.TenantSecurityUtil;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

@Service
public class SiteAccessService {

    private final SiteRepository siteRepository;

    public SiteAccessService(SiteRepository siteRepository) {
        this.siteRepository = siteRepository;
    }

    public void validateAndSetCurrentSite(Long siteId) {
        if (siteId == null) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "siteId is required");
        }

        boolean allowed = TenantSecurityUtil.isGlobalSuperAdmin()
                ? siteRepository.findByIdAndIsDeletedFalse(siteId).isPresent()
                : siteRepository.findByIdAndCompanyIdAndIsDeletedFalse(siteId, TenantSecurityUtil.currentCompanyIdOrFail()).isPresent();

        if (!allowed) {
            throw new CustomException(HttpStatus.FORBIDDEN, "Invalid site access for current user");
        }

        TenantContext.setCurrentSite(siteId);
    }
}
