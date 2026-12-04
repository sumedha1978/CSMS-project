package com.cstech.cms.service;


import com.cstech.cms.request.CreateSiteRequest;
import com.cstech.cms.request.SiteFilterRequest;
import com.cstech.cms.request.UpdateSiteRequest;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.response.SiteResponse;

import java.util.List;

public interface SiteService {

    /**
     * Create Site
     */
    SiteResponse createSite(
            CreateSiteRequest request
    );

    /**
     * Get Site By Id
     */
    SiteResponse getSiteById(
            Long siteId
    );

    /**
     * Get Site By Site Code
     */
    SiteResponse getSiteByCode(
            String siteCode
    );

    /**
     * Get All Sites
     */
    PageResponse<SiteResponse> getAllSites(
            Integer page,
            Integer size,
            String sortBy,
            String sortDirection
    );

    /**
     * Search Sites
     */
    PageResponse<SiteResponse> searchSites(
            SiteFilterRequest request,
            Integer page,
            Integer size,
            String sortBy,
            String sortDirection
    );

    /**
     * Update Site
     */
    SiteResponse updateSite(
            Long siteId,
            UpdateSiteRequest request
    );

    /**
     * Soft Delete Site
     */
    void deleteSite(
            Long siteId
    );

    List<SiteResponse> findNearest(
            Double lat,
            Double lng,
            Double radius
    );
}