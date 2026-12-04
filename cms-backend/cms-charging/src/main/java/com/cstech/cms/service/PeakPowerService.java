package com.cstech.cms.service;

import com.cstech.cms.entity.Charger;
import com.cstech.cms.entity.PeakPowerPolicy;
import com.cstech.cms.entity.Site;
import com.cstech.cms.enums.PeakPowerAction;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.repository.ChargerRepository;
import com.cstech.cms.repository.MeterValueRepository;
import com.cstech.cms.repository.PeakPowerPolicyRepository;
import com.cstech.cms.repository.SiteRepository;
import com.cstech.cms.request.PeakPowerPolicyRequest;
import com.cstech.cms.response.PeakPowerPolicyResponse;
import com.cstech.cms.utility.TenantSecurityUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Slf4j
@Service
@RequiredArgsConstructor
public class PeakPowerService {

    private final ChargerRepository chargerRepository;
    private final MeterValueRepository meterValueRepository;
    private final PeakPowerPolicyRepository peakPowerPolicyRepository;
    private final SiteRepository siteRepository;

    public boolean isStartAllowed(
            String chargerId
    ) {

        Charger charger =
                chargerRepository.findById(chargerId)
                        .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, "Charger not found"));

        Long siteId =
                charger.getSiteId();

        if (siteId == null) {
            return true;
        }

        PeakPowerPolicy policy =
                peakPowerPolicyRepository
                        .findBySiteIdAndEnabledTrue(siteId)
                        .orElse(null);

        if (policy == null) {
            return true;
        }

        // If policy is just to alert or rebalance, we allow the start
        if (policy.getAction() == PeakPowerAction.ALERT_ONLY ||
            policy.getAction() == PeakPowerAction.REDUCE_EXISTING_SESSIONS ||
            policy.getAction() == PeakPowerAction.STOP_OLDEST_SESSION) {
            return true;
        }

        BigDecimal currentSiteLoad =
                meterValueRepository.calculateCurrentSiteLoad(siteId);

        if (currentSiteLoad == null) {
            currentSiteLoad = BigDecimal.ZERO;
        }

        BigDecimal chargerCapacityW =
                charger.getCapacityKw() != null
                        ? BigDecimal.valueOf(charger.getCapacityKw())
                        .multiply(BigDecimal.valueOf(1000))
                        : BigDecimal.ZERO;

        BigDecimal projectedLoad =
                currentSiteLoad.add(chargerCapacityW);

        if (projectedLoad.compareTo(policy.getMaxPowerW()) > 0) {

            log.warn(
                    "Peak power exceeded -> siteId={}, current={}W, charger={}W, limit={}W, action={}",
                    siteId,
                    currentSiteLoad,
                    chargerCapacityW,
                    policy.getMaxPowerW(),
                    policy.getAction()
            );

            return false;
        }

        return true;
    }

    @Transactional
    public PeakPowerPolicyResponse save(
            PeakPowerPolicyRequest request
    ) {

        Long companyId = TenantSecurityUtil.currentCompanyIdOrFail();

        Site site = (TenantSecurityUtil.isGlobalSuperAdmin()
                ? siteRepository.findById(request.getSiteId())
                : siteRepository.findByIdAndCompanyId(request.getSiteId(), companyId))
                .orElseThrow(() ->
                        new CustomException(HttpStatus.NOT_FOUND, "Site not found"));

        PeakPowerPolicy policy = (TenantSecurityUtil.isGlobalSuperAdmin()
                ? peakPowerPolicyRepository.findBySiteId(site.getId())
                : peakPowerPolicyRepository.findBySiteIdAndCompanyId(site.getId(), companyId))
                        .orElse(
                                PeakPowerPolicy.builder()
                                        .companyId(companyId)
                                        .siteId(site.getId())
                                        .build()
                        );

        policy.setMaxPowerW(request.getMaxPowerW());
        policy.setAction(request.getAction());
        policy.setEnabled(request.getEnabled());

        policy = peakPowerPolicyRepository.save(policy);

        return PeakPowerPolicyResponse.builder()
                .id(policy.getId())
                .companyId(policy.getCompanyId())
                .siteId(site.getId())
                .siteName(site.getSiteName())
                .maxPowerW(policy.getMaxPowerW())
                .action(policy.getAction())
                .enabled(policy.getEnabled())
                .createdAt(policy.getCreatedAt())
                .updatedAt(policy.getUpdatedAt())
                .build();
    }

    public PeakPowerPolicyResponse getBySite(
            Long siteId
    ) {
        Long companyId = TenantSecurityUtil.currentCompanyIdOrFail();

        PeakPowerPolicy policy = (TenantSecurityUtil.isGlobalSuperAdmin()
                ? peakPowerPolicyRepository.findBySiteId(siteId)
                : peakPowerPolicyRepository.findBySiteIdAndCompanyId(siteId, companyId))
                .orElseThrow(() ->
                        new CustomException("Policy not found"));

        Site site = (TenantSecurityUtil.isGlobalSuperAdmin()
                ? siteRepository.findById(siteId)
                : siteRepository.findByIdAndCompanyId(siteId, companyId))
                .orElseThrow(() ->
                        new CustomException("Site not found"));

        return PeakPowerPolicyResponse.builder()
                .id(policy.getId())
                .companyId(policy.getCompanyId())
                .siteId(siteId)
                .siteName(site.getSiteName())
                .maxPowerW(policy.getMaxPowerW())
                .action(policy.getAction())
                .enabled(policy.getEnabled())
                .createdAt(policy.getCreatedAt())
                .updatedAt(policy.getUpdatedAt())
                .build();
    }

    @Transactional
    public void delete(
            Long siteId
    ) {
        Long companyId = TenantSecurityUtil.currentCompanyIdOrFail();

        PeakPowerPolicy policy = (TenantSecurityUtil.isGlobalSuperAdmin()
                ? peakPowerPolicyRepository.findBySiteId(siteId)
                : peakPowerPolicyRepository.findBySiteIdAndCompanyId(siteId, companyId))
                .orElseThrow(() ->
                        new CustomException("Policy not found"));

        peakPowerPolicyRepository.delete(policy);
    }
}
