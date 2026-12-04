package com.cstech.cms.scheduler;

import com.cstech.cms.context.TenantContext;
import com.cstech.cms.repository.SiteRepository;
import com.cstech.cms.service.LoadBalancingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class LoadBalancingScheduler {

    private final SiteRepository siteRepository;

    private final LoadBalancingService balancingService;

    @Scheduled(fixedDelay = 300000)
    public void rebalanceAllSites() {

        siteRepository.findAll()
                .forEach(site -> {

                    try {
                        TenantContext.setCurrentTenant(site.getCompanyId());
                        balancingService.rebalance(
                                site.getId()
                        );

                    } catch (Exception ex) {

                        log.error(
                                "Rebalance failed -> site={}",
                                site.getId(),
                                ex
                        );
                    } finally {
                        TenantContext.clear();
                    }
                });
    }

}
