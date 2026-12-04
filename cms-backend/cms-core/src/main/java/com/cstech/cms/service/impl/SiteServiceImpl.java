package com.cstech.cms.service.impl;

import com.cstech.cms.entity.Site;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.exception.ResourceNotFoundException;
import com.cstech.cms.mapper.SiteMapper;
import com.cstech.cms.repository.CompanyRepository;
import com.cstech.cms.repository.SiteRepository;
import com.cstech.cms.request.CreateSiteRequest;
import com.cstech.cms.request.SiteFilterRequest;
import com.cstech.cms.request.UpdateSiteRequest;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.response.SiteResponse;

import com.cstech.cms.service.SiteService;
import com.cstech.cms.utility.CommonPageUtil;
import com.cstech.cms.utility.SiteSpecification;
import com.cstech.cms.utility.TenantSecurityUtil;
import jakarta.transaction.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class SiteServiceImpl implements SiteService {

    private static final Map<String, String> SORT_FIELD_MAPPING = Map.ofEntries(
            Map.entry("id", "id"),
            Map.entry("siteName", "siteName"),
            Map.entry("siteCode", "siteCode"),
            Map.entry("siteType", "siteType"),
            Map.entry("operatorType", "operatorType"),
            Map.entry("city", "address.city"),
            Map.entry("state", "address.state"),
            Map.entry("country", "address.country"),
            Map.entry("createdAt", "createdAt"),
            Map.entry("updatedAt", "updatedAt")
    );

    private final SiteRepository siteRepository;
    private final CompanyRepository companyRepository;
    private final SiteMapper siteMapper;
    

    public SiteServiceImpl(
            SiteRepository siteRepository,
            CompanyRepository companyRepository,
            SiteMapper siteMapper
    ) {
        this.siteRepository = siteRepository;
        this.companyRepository = companyRepository;
        this.siteMapper = siteMapper;
        
    }

    @Override
    @Transactional
    public SiteResponse createSite(
            CreateSiteRequest request
    ) {
        Long companyId = TenantSecurityUtil.currentCompanyIdOrFail();

        if (companyId != null && !companyRepository.existsById(companyId)) {
            throw new ResourceNotFoundException("Company not found with id " + companyId);
        }

        if (siteRepository.existsBySiteCodeAndCompanyIdAndIsDeletedFalse(
                request.getSiteCode(),
                companyId
        )) {
            throw new CustomException(HttpStatus.CONFLICT, "Site already exists :" + request.getSiteCode());
        }

        Site site = siteMapper.toEntity(request);
        site.setCompanyId(companyId);
        site.setIsDeleted(Boolean.FALSE);

        Site saved = siteRepository.save(site);
        // dashboardRealtimeService.publishDashboardKpiChanged(companyId);

        return siteMapper.toResponse(saved);
    }

    @Override
    public SiteResponse getSiteById(
            Long siteId
    ) {
        Long companyId = TenantSecurityUtil.currentCompanyIdOrFail();

        Site site = siteRepository.findOne(
                TenantSecurityUtil.tenantScopedSpec((root, query, cb) ->
                        cb.and(
                                cb.equal(root.get("id"), siteId),
                                cb.equal(root.get("companyId"), companyId),
                                cb.isFalse(root.get("isDeleted"))
                        )
                )
        ).orElseThrow(() ->
                new ResourceNotFoundException("Site not found with id " + siteId)
        );

        return siteMapper.toResponse(site);
    }

    @Override
    public SiteResponse getSiteByCode(
            String siteCode
    ) {
        Long companyId = TenantSecurityUtil.currentCompanyIdOrFail();

        Site site = siteRepository.findOne(
                TenantSecurityUtil.tenantScopedSpec((root, query, cb) ->
                        cb.and(
                                cb.equal(root.get("siteCode"), siteCode),
                                cb.equal(root.get("companyId"), companyId),
                                cb.isFalse(root.get("isDeleted"))
                        )
                )
        ).orElseThrow(() ->
                new ResourceNotFoundException("Site not found with code " + siteCode)
        );

        return siteMapper.toResponse(site);
    }

    @Override
    public PageResponse<SiteResponse> getAllSites(
            Integer page,
            Integer size,
            String sortBy,
            String sortDirection
    ) {
        Long companyId = TenantSecurityUtil.currentCompanyIdOrFail();

        String requestedSortBy = (sortBy == null || sortBy.isBlank()) ? "createdAt" : sortBy.trim();
        String finalSortBy = SORT_FIELD_MAPPING.get(requestedSortBy);

        if (finalSortBy == null) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "Unsupported sortBy value: " + requestedSortBy);
        }

        Pageable pageable = CommonPageUtil.buildPageable(
                page,
                size,
                finalSortBy,
                sortDirection == null ? null : sortDirection.trim().toUpperCase(Locale.ROOT),
                "createdAt",
                "id",
                Sort.Direction.DESC
        );

        // Use tenantScopedSpec to handle multi-tenancy consistently
        Page<Site> sitePage = siteRepository.findAll(
                TenantSecurityUtil.tenantScopedSpec((root, query, cb) ->
                        cb.and(
                                cb.equal(root.get("companyId"), companyId),
                                cb.isFalse(root.get("isDeleted"))
                        )
                ),
                pageable
        );

        return CommonPageUtil.toPageResponse(sitePage, siteMapper::toResponse);
    }

    @Override
    public PageResponse<SiteResponse> searchSites(
            SiteFilterRequest request,
            Integer page,
            Integer size,
            String sortBy,
            String sortDirection
    ) {
        Long companyId = TenantSecurityUtil.currentCompanyIdOrFail();

        Pageable pageable = CommonPageUtil.buildPageable(
                page,
                size,
                sortBy,
                sortDirection,
                "createdAt",
                "id",
                Sort.Direction.DESC
        );

        Page<Site> sitePage = siteRepository.findAll(
                TenantSecurityUtil.tenantScopedSpec(
                        SiteSpecification.search(
                                companyId,
                                request,
                                TenantSecurityUtil.isGlobalSuperAdmin()
                        )
                ),
                pageable
        );

        return CommonPageUtil.toPageResponse(sitePage, siteMapper::toResponse);
    }

    @Override
    @Transactional
    public SiteResponse updateSite(
            Long siteId,
            UpdateSiteRequest request
    ) {
        Long companyId = TenantSecurityUtil.currentCompanyIdOrFail();

        Site site = siteRepository.findOne(
                TenantSecurityUtil.tenantScopedSpec((root, query, cb) ->
                        cb.and(
                                cb.equal(root.get("id"), siteId),
                                cb.equal(root.get("companyId"), companyId),
                                cb.isFalse(root.get("isDeleted"))
                        )
                )
        ).orElseThrow(() ->
                new ResourceNotFoundException("Site not found with id " + siteId)
        );

        if (request.getSiteCode() != null && siteRepository.existsBySiteCodeAndCompanyIdAndIdNotAndIsDeletedFalse(
                request.getSiteCode(),
                companyId,
                siteId
        )) {
            throw new CustomException(HttpStatus.CONFLICT, "Site code already exists: " + request.getSiteCode());
        }

        siteMapper.updateEntity(request, site);

        Site updated = siteRepository.save(site);
        SiteResponse responseData = siteMapper.toResponse(updated);
        // dashboardRealtimeService.publishSiteDetailChanged(companyId, siteId, responseData);

        return responseData;
    }

    @Override
    @Transactional
    public void deleteSite(
            Long siteId
    ) {
        Long companyId = TenantSecurityUtil.currentCompanyIdOrFail();

        Site site = siteRepository.findOne(
                TenantSecurityUtil.tenantScopedSpec((root, query, cb) ->
                        cb.and(
                                cb.equal(root.get("id"), siteId),
                                cb.equal(root.get("companyId"), companyId),
                                cb.isFalse(root.get("isDeleted"))
                        )
                )
        ).orElseThrow(() ->
                new ResourceNotFoundException("Site not found with id " + siteId)
        );

        site.setIsDeleted(Boolean.TRUE);
        site.setDeletedAt(Instant.now());

        siteRepository.save(site);
        // dashboardRealtimeService.publishDashboardKpiChanged(companyId);
        // dashboardRealtimeService.publishSiteDetailChanged(companyId, siteId, siteMapper.toResponse(site));
    }

    @Override
    public List<SiteResponse> findNearest(
            Double lat,
            Double lng,
            Double radius
    ) {

        List<Site> sites;

        if (TenantSecurityUtil
                .isGlobalSuperAdmin()) {

            sites =
                    siteRepository.findNearestSites(
                            lat,
                            lng,
                            radius
                    );

        } else {

            sites =
                    siteRepository
                            .findNearestSitesByCompanyId(
                                    lat,
                                    lng,
                                    radius,
                                    TenantSecurityUtil
                                            .currentCompanyIdOrFail()
                            );
        }

        return sites.stream()
                .map(siteMapper::toResponse)
                .toList();
    }
}
