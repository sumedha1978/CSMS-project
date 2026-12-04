package com.cstech.cms.scheduler;

import com.cstech.cms.context.TenantContext;
import com.cstech.cms.repository.SiteRepository;
import com.cstech.cms.service.SmartChargingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class TariffSmartChargingScheduler {

    private final SiteRepository siteRepository;
    private final SmartChargingService smartChargingService;

    /**
     * Re-apply tariff schedules every hour to ensure chargers are up to date 
     * with current time-of-use limits.
     */
    @Scheduled(cron = "0 0 * * * *")
    public void applyDailyTariffs() {
        log.info("Starting hourly tariff schedule application...");
        siteRepository.findAll().forEach(site -> {
            try {
                TenantContext.setCurrentTenant(site.getCompanyId());
                smartChargingService.applyTariffSchedulesToSite(site.getId());
            } catch (Exception e) {
                log.error("Failed to apply tariffs for site {}", site.getId(), e);
            } finally {
                TenantContext.clear();
            }
        });
    }
}
