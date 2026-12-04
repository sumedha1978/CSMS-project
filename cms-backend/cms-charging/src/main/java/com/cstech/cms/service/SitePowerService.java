package com.cstech.cms.service;

public interface SitePowerService {
    public Double getCurrentSitePower(Long siteId);

    public boolean willExceedLimit(
            Long siteId,
            Double incomingPowerKw
    );
}
