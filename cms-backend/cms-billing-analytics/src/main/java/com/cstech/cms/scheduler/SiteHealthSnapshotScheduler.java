package com.cstech.cms.scheduler;

import com.cstech.cms.context.TenantContext;
import com.cstech.cms.entity.Charger;
import com.cstech.cms.entity.Site;
import com.cstech.cms.entity.SiteHealthSnapshot;
import com.cstech.cms.enums.ChargerState;
import com.cstech.cms.repository.ChargerRepository;
import com.cstech.cms.repository.SiteHealthSnapshotRepository;
import com.cstech.cms.repository.SiteRepository;
import com.cstech.cms.repository.TransactionRepository;
import com.cstech.cms.service.SiteTelemetryService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.User;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class SiteHealthSnapshotScheduler {

    private final SiteRepository siteRepository;
    private final ChargerRepository chargerRepository;
    private final SiteHealthSnapshotRepository siteHealthSnapshotRepository;
    private final TransactionRepository transactionRepository;
    private final SiteTelemetryService siteTelemetryService;

    private void authenticateSystemUser() {
        SimpleGrantedAuthority authority = new SimpleGrantedAuthority("ROLE_SUPER_ADMIN");
        User systemUser = new User("system@cstech.ai", "", List.of(authority));
        UsernamePasswordAuthenticationToken authToken =
                new UsernamePasswordAuthenticationToken(systemUser, null, systemUser.getAuthorities());
        SecurityContextHolder.getContext().setAuthentication(authToken);
    }

    @EventListener(ApplicationReadyEvent.class)
    public void initSnapshots() {
        log.info("System Startup: Generating initial site health snapshots...");
        captureSnapshots();
    }

    @Scheduled(fixedRate = 60000) // Run every 1 minute to keep snapshots fresh for testing
    public void scheduledCapture() {
        log.info("Scheduled task: Generating site health snapshots...");
        captureSnapshots();
    }

    private void captureSnapshots() {
        authenticateSystemUser();
        try {
            List<Site> sites = siteRepository.findAllByIsDeletedFalse();
            for (Site site : sites) {
                try {
                    TenantContext.setCurrentTenant(site.getCompanyId());

                    List<Charger> chargers = chargerRepository.findAllBySiteId(site.getId());
                    List<String> chargerIds = chargers.stream().map(Charger::getId).toList();

                    long total = chargers.size();
                    long available = chargers.stream().filter(c -> c.getState() == ChargerState.AVAILABLE).count();
                    long faulted = chargers.stream().filter(c -> c.getState() == ChargerState.FAULTED || c.getState() == ChargerState.PARTIALLY_FAULTED).count();
                    long offline = chargers.stream().filter(c -> c.getState() == ChargerState.OFFLINE).count();
                    long occupied = chargerIds.isEmpty() ? 0L : transactionRepository.countByChargerIdInAndEndTimeIsNull(chargerIds);

                    double health = siteTelemetryService.calculateHealthScore(chargers);
                    double uptime = total == 0 ? 0.0 : ((double) (total - offline) / total) * 100.0;
                    double occupancy = total == 0 ? 0.0 : ((double) occupied / total) * 100.0;

                    SiteHealthSnapshot snapshot = SiteHealthSnapshot.builder()
                            .companyId(site.getCompanyId())
                            .siteId(site.getId())
                            .healthScore(health)
                            .uptimePercentage(uptime)
                            .occupancyPercentage(occupancy)
                            .availableChargers(available)
                            .occupiedChargers(occupied)
                            .faultedChargers(faulted)
                            .offlineChargers(offline)
                            .build();

                    siteHealthSnapshotRepository.save(snapshot);
                    log.info("Saved health snapshot for site: {} (health={}, uptime={})", site.getSiteName(), health, uptime);
                } catch (Exception e) {
                    log.error("Failed to generate health snapshot for site id: {}", site.getId(), e);
                } finally {
                    TenantContext.clear();
                }
            }
        } finally {
            SecurityContextHolder.clearContext();
        }
    }
}
