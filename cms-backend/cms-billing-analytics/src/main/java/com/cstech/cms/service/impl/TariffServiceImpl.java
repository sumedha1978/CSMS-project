package com.cstech.cms.service.impl;

import com.cstech.cms.entity.Site;
import com.cstech.cms.entity.Tariff;
import com.cstech.cms.entity.TariffSchedule;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.repository.SiteRepository;
import com.cstech.cms.repository.TariffRepository;
import com.cstech.cms.repository.TariffScheduleRepository;
import com.cstech.cms.request.TariffScheduleRequest;
import com.cstech.cms.response.TariffScheduleResponse;
import com.cstech.cms.service.TariffService;
import com.cstech.cms.utility.TenantSecurityUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Slf4j
public class TariffServiceImpl implements TariffService {

    private final TariffRepository tariffRepository;
    private final SiteRepository siteRepository;
    private final TariffScheduleRepository scheduleRepository;

    public TariffServiceImpl(TariffRepository tariffRepository, 
                             SiteRepository siteRepository, 
                             TariffScheduleRepository scheduleRepository) {
        this.tariffRepository = tariffRepository;
        this.siteRepository = siteRepository;
        this.scheduleRepository = scheduleRepository;
    }

    @Override
    @Transactional
    @CacheEvict(value = "tariffs", allEntries = true)
    public void updateRate(BigDecimal ratePerKwh) {
        updateRate(TenantSecurityUtil.currentCompanyIdOrFail(), ratePerKwh);
    }

    @Override
    @Transactional
    @CacheEvict(value = "tariffs", allEntries = true)
    public void updateRate(Long companyId, BigDecimal ratePerKwh) {
        if (companyId == null) {
             throw new CustomException(HttpStatus.BAD_REQUEST, "companyId is required to update tariff");
        }

        // Security check: if not SUPER_ADMIN, companyId must match TenantContext
        if (!TenantSecurityUtil.isGlobalSuperAdmin() && !companyId.equals(TenantSecurityUtil.currentCompanyIdOrFail())) {
            throw new CustomException(HttpStatus.FORBIDDEN, "Cannot update tariff for another company");
        }

        tariffRepository.deactivateAllActiveTariffsByCompanyId(companyId);

        Tariff tariff = new Tariff();
        tariff.setCompanyId(companyId);
        tariff.setRatePerKwh(ratePerKwh);
        tariff.setActive(true);
        tariff.setCreatedAt(LocalDateTime.now());

        tariffRepository.save(tariff);
        log.info("Tariff created at {} with rate per kWh {} for tenant {}", tariff.getCreatedAt(), ratePerKwh, tariff.getCompanyId());
    }

    @Override
    @Cacheable(value = "tariffs", key = "'active'")
    public BigDecimal getActiveRatePerKwh() {
        if (TenantSecurityUtil.isGlobalSuperAdmin()) {
            return BigDecimal.ZERO; // Global super admin doesn't have a single active rate
        }
        return tariffRepository.findFirstByCompanyIdAndActiveTrueOrderByCreatedAtDesc(TenantSecurityUtil.currentCompanyIdOrFail())
                .map(Tariff::getRatePerKwh)
                .orElse(BigDecimal.ZERO); // Default to ZERO if no active tariff
    }

    @Override
    public BigDecimal getActiveRatePerKwhForSite(Long siteId) {
        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin()
                ? siteRepository.findById(siteId)
                .map(site -> site.getCompanyId())
                .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, "Site not found"))
                : TenantSecurityUtil.currentCompanyIdOrFail();

        return tariffRepository.findFirstByCompanyIdAndActiveTrueOrderByCreatedAtDesc(companyId)
                .map(Tariff::getRatePerKwh)
                .orElse(BigDecimal.ZERO);
    }

    @Override
    @Transactional
    public TariffScheduleResponse saveSchedule(TariffScheduleRequest request) {
        Long companyId = TenantSecurityUtil.currentCompanyIdOrFail();
        
        Site site = (TenantSecurityUtil.isGlobalSuperAdmin()
                ? siteRepository.findById(request.getSiteId())
                : siteRepository.findByIdAndCompanyId(request.getSiteId(), companyId))
                .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, "Site not found"));

        TariffSchedule schedule = request.getId() != null 
                ? (TenantSecurityUtil.isGlobalSuperAdmin()
                    ? scheduleRepository.findById(request.getId())
                    : scheduleRepository.findByIdAndCompanyId(request.getId(), companyId))
                    .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, "Schedule not found"))
                : new TariffSchedule();

        schedule.setCompanyId(companyId);
        schedule.setSiteId(site.getId());
        schedule.setName(request.getName());
        schedule.setStartTime(request.getStartTime());
        schedule.setEndTime(request.getEndTime());
        schedule.setRatePerKwh(request.getRatePerKwh());
        schedule.setMaxChargingPowerKw(request.getMaxChargingPowerKw());
        schedule.setPriority(request.getPriority());
        schedule.setEnabled(request.getEnabled());

        schedule = scheduleRepository.save(schedule);

        return mapToResponse(schedule);
    }

    @Override
    public List<TariffScheduleResponse> getSchedulesBySite(Long siteId) {
        if (siteId == null) return List.of();

        // 🛡️ Security Check: Ensure user has access to this site
        if (!TenantSecurityUtil.isGlobalSuperAdmin()) {
            Long companyId = TenantSecurityUtil.currentCompanyIdOrFail();
            siteRepository.findByIdAndCompanyId(siteId, companyId)
                .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, "Site not found"));
        }

        return scheduleRepository.findBySiteIdAndEnabledTrueOrderByStartTimeAsc(siteId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteSchedule(Long id) {
        Long companyId = TenantSecurityUtil.currentCompanyIdOrFail();

        TariffSchedule schedule = (TenantSecurityUtil.isGlobalSuperAdmin()
                ? scheduleRepository.findById(id)
                : scheduleRepository.findByIdAndCompanyId(id, companyId))
                .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, "Schedule not found"));
        
        scheduleRepository.delete(schedule);
    }

    private TariffScheduleResponse mapToResponse(TariffSchedule schedule) {
        return TariffScheduleResponse.builder()
                .id(schedule.getId())
                .companyId(schedule.getCompanyId())
                .siteId(schedule.getSiteId())
                .name(schedule.getName())
                .startTime(schedule.getStartTime())
                .endTime(schedule.getEndTime())
                .ratePerKwh(schedule.getRatePerKwh())
                .maxChargingPowerKw(schedule.getMaxChargingPowerKw())
                .priority(schedule.getPriority())
                .enabled(schedule.getEnabled())
                .createdAt(schedule.getCreatedAt())
                .updatedAt(schedule.getUpdatedAt())
                .build();
    }
}
