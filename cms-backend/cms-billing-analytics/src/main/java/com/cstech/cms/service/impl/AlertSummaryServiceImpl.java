package com.cstech.cms.service.impl;

import com.cstech.cms.entity.Charger;
import com.cstech.cms.entity.ChargerAlertSummary;
import com.cstech.cms.repository.ChargerAlertSummaryRepository;
import com.cstech.cms.repository.ChargerRepository;
import com.cstech.cms.response.ChargerAlertSummaryResponse;
import com.cstech.cms.response.CompanyAlertSummaryResponse;
import com.cstech.cms.response.SiteAlertSummaryResponse;
import com.cstech.cms.service.AlertSummaryService;
import com.cstech.cms.utility.TenantSecurityUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import static java.util.Objects.requireNonNullElse;

@Service
@RequiredArgsConstructor
public class AlertSummaryServiceImpl implements AlertSummaryService {

    private final ChargerAlertSummaryRepository repository;
    private final ChargerRepository chargerRepository;

    public SiteAlertSummaryResponse getSummaryBySite(Long siteId) {
        Long companyId = TenantSecurityUtil.currentCompanyIdOrFail();
        List<ChargerAlertSummary> rawSummaries = repository.findBySiteIdAndCompanyId(siteId, companyId);

        // Map of chargerId -> Charger for quick lookup of location and status
        Map<String, Charger> chargerMap = chargerRepository.findAllByCompanyIdAndSiteId(companyId, siteId).stream()
                .collect(Collectors.toMap(Charger::getId, c -> c, (a, b) -> a));

        // Aggregate by chargerId across all buckets
        Map<String, ChargerAlertSummaryResponse> aggregated = rawSummaries.stream()
                .filter(summary -> chargerMap.containsKey(summary.getChargerId()))
                .collect(Collectors.toMap(
                        ChargerAlertSummary::getChargerId,
                        summary -> {
                            Charger charger = chargerMap.get(summary.getChargerId());
                            return new ChargerAlertSummaryResponse(
                                    summary.getChargerId(),
                                    charger != null ? charger.getState().name() : null,
                                    requireNonNullElse(summary.getCriticalCount(), 0L),
                                    requireNonNullElse(summary.getWarningCount(), 0L),
                                    requireNonNullElse(summary.getResolvedCount(), 0L),
                                    requireNonNullElse(summary.getActiveCount(), 0L)
                            );
                        },
                        (existing, replacement) -> {
                            existing.setCriticalCount(requireNonNullElse(existing.getCriticalCount(), 0L) + requireNonNullElse(replacement.getCriticalCount(), 0L));
                            existing.setWarningCount(requireNonNullElse(existing.getWarningCount(), 0L) + requireNonNullElse(replacement.getWarningCount(), 0L));
                            existing.setResolvedCount(requireNonNullElse(existing.getResolvedCount(), 0L) + requireNonNullElse(replacement.getResolvedCount(), 0L));
                            existing.setActiveCount(requireNonNullElse(existing.getActiveCount(), 0L) + requireNonNullElse(replacement.getActiveCount(), 0L));
                            return existing;
                        }
                ));

        List<ChargerAlertSummaryResponse> chargerSummaries = List.copyOf(aggregated.values());
        
        int affectedChargersCount = (int) chargerSummaries.stream()
                .filter(c -> c.getActiveCount() > 0)
                .count();

        return SiteAlertSummaryResponse.builder()
                .siteId(siteId)
                .affectedChargersCount(affectedChargersCount)
                .chargers(chargerSummaries)
                .build();
    }

    public CompanyAlertSummaryResponse getSummaryByCompany() {
        Long companyId = TenantSecurityUtil.currentCompanyIdOrFail();
        List<ChargerAlertSummary> rawSummaries = repository.findByCompanyId(companyId);

        long criticalCount = 0;
        long warningCount = 0;
        long resolvedCount = 0;
        long activeCount = 0;
        Set<String> affectedChargers = new HashSet<>();

        for (ChargerAlertSummary summary : rawSummaries) {
            if (summary == null) continue;
            
            criticalCount += requireNonNullElse(summary.getCriticalCount(), 0L);
            warningCount += requireNonNullElse(summary.getWarningCount(), 0L);
            resolvedCount += requireNonNullElse(summary.getResolvedCount(), 0L);
            activeCount += requireNonNullElse(summary.getActiveCount(), 0L);
            
            if (requireNonNullElse(summary.getActiveCount(), 0L) > 0 && summary.getChargerId() != null) {
                affectedChargers.add(summary.getChargerId());
            }
        }

        return CompanyAlertSummaryResponse.builder()
                .companyId(companyId)
                .totalAffectedChargersCount(affectedChargers.size())
                .criticalCount(criticalCount)
                .warningCount(warningCount)
                .resolvedCount(resolvedCount)
                .activeCount(activeCount)
                .build();
    }
}
