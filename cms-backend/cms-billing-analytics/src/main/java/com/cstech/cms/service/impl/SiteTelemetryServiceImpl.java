package com.cstech.cms.service.impl;

import com.cstech.cms.context.TenantContext;
import com.cstech.cms.dto.dashboard.EnergyKpiResponse;
import com.cstech.cms.dto.siteTelemetry.ChargerDetailsResponse;
import com.cstech.cms.dto.siteTelemetry.HealthDegradationResponse;
import com.cstech.cms.dto.siteTelemetry.SiteChargerDetailsResponse;
import com.cstech.cms.dto.siteTelemetry.SiteDistributionResponse;
import com.cstech.cms.dto.siteTelemetry.SiteHealthRankingResponse;
import com.cstech.cms.dto.siteTelemetry.SiteHealthTrendResponse;
import com.cstech.cms.dto.siteTelemetry.SiteInfrastructureResponse;
import com.cstech.cms.dto.siteTelemetry.SiteOverviewResponse;
import com.cstech.cms.dto.siteTelemetry.SiteUtilizationResponse;
import com.cstech.cms.entity.Charger;
import com.cstech.cms.entity.ConnectorStatus;
import com.cstech.cms.entity.ConnectorStatus;
import com.cstech.cms.entity.HealthDegradation;
import com.cstech.cms.entity.Site;
import com.cstech.cms.enums.ChargerState;
import com.cstech.cms.enums.ConnectionStatus;
import com.cstech.cms.enums.HealthDegradationReason;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.mapper.ChargerMapper;
import com.cstech.cms.mapper.ConnectorMapper;
import com.cstech.cms.repository.AlertRepository;
import com.cstech.cms.repository.ChargerRepository;
import com.cstech.cms.repository.ConnectorStatusRepository;
import com.cstech.cms.repository.EnergyKpiRepository;
import com.cstech.cms.repository.HealthDegradationRepository;
import com.cstech.cms.repository.SiteHealthSnapshotRepository;
import com.cstech.cms.repository.SiteRepository;
import com.cstech.cms.repository.TransactionRepository;
import com.cstech.cms.request.SiteFilterRequest;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.service.KpiService;
import com.cstech.cms.service.SiteTelemetryService;
import com.cstech.cms.utility.CommonPageUtil;
import com.cstech.cms.utility.SiteSpecification;
import com.cstech.cms.utility.TenantSecurityUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor
public class SiteTelemetryServiceImpl implements SiteTelemetryService {

    private final SiteRepository siteRepository;
    private final ChargerRepository chargerRepository;
    private final TransactionRepository transactionRepository;
    private final EnergyKpiRepository energyKpiRepository;
    private final KpiService kpiService;
    private final SiteHealthSnapshotRepository siteHealthSnapshotRepository;
    private final HealthDegradationRepository healthDegradationRepository;
    private final AlertRepository alertRepository;
    private final ConnectorStatusRepository connectorStatusRepository;
    private final ChargerMapper chargerMapper;
    private final ConnectorMapper connectorMapper;

    private static final java.time.ZoneId UTC_ZONE = java.time.ZoneId.of("UTC");

    @Override
    public SiteOverviewResponse getOverview() {
        boolean isSuperAdmin = TenantSecurityUtil.isGlobalSuperAdmin();
        Long companyId = isSuperAdmin ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        Long siteId = TenantContext.getCurrentSite();

        long totalSites, totalChargers, availableNow, occupied, faulted, offline;
        Double energyKwh;
        BigDecimal revenue;

        if (isSuperAdmin) {
            if (siteId != null) {
                totalSites = 1L;
                List<Charger> siteChargers = chargerRepository.findAllBySiteId(siteId);
                List<String> chargerIds = siteChargers.stream().map(Charger::getId).toList();
                totalChargers = siteChargers.size();
                availableNow = siteChargers.stream().filter(c -> c.getState() == ChargerState.AVAILABLE).count();
                occupied = chargerIds.isEmpty() ? 0L : transactionRepository.countByChargerIdInAndEndTimeIsNull(chargerIds);
                faulted = siteChargers.stream().filter(c -> c.getState() == ChargerState.FAULTED || c.getState() == ChargerState.PARTIALLY_FAULTED).count();
                offline = siteChargers.stream().filter(c -> c.getState() == ChargerState.OFFLINE).count();
                energyKwh = transactionRepository.getTotalEnergyBySiteIdJoin(siteId);
                revenue = transactionRepository.getTotalRevenueBySiteIdJoin(siteId);
            } else {
                totalSites = siteRepository.countByIsDeletedFalse();
                totalChargers = chargerRepository.count();
                availableNow = chargerRepository.countByState(ChargerState.AVAILABLE);
                occupied = transactionRepository.countByEndTimeIsNull();
                faulted = chargerRepository.countByState(ChargerState.FAULTED) + chargerRepository.countByState(ChargerState.PARTIALLY_FAULTED);
                offline = chargerRepository.countByState(ChargerState.OFFLINE);
                energyKwh = transactionRepository.getTotalEnergy();
                revenue = transactionRepository.getTotalRevenue();
            }
        } else {
            if (siteId != null) {
                if (siteRepository.findByIdAndCompanyIdAndIsDeletedFalse(siteId, companyId).isEmpty()) {
                    throw new CustomException(HttpStatus.FORBIDDEN, "Access denied to site");
                }
                totalSites = 1L;
                List<Charger> siteChargers = chargerRepository.findAllByCompanyIdAndSiteId(companyId, siteId);
                List<String> chargerIds = siteChargers.stream().map(Charger::getId).toList();
                totalChargers = siteChargers.size();
                availableNow = siteChargers.stream().filter(c -> c.getState() == ChargerState.AVAILABLE).count();
                occupied = chargerIds.isEmpty() ? 0L : transactionRepository.countByChargerIdInAndEndTimeIsNull(chargerIds);
                faulted = siteChargers.stream().filter(c -> c.getState() == ChargerState.FAULTED || c.getState() == ChargerState.PARTIALLY_FAULTED).count();
                offline = siteChargers.stream().filter(c -> c.getState() == ChargerState.OFFLINE).count();
                energyKwh = transactionRepository.getTotalEnergyBySiteIdJoin(siteId);
                revenue = transactionRepository.getTotalRevenueBySiteIdJoin(siteId);
            } else {
                totalSites = siteRepository.countByCompanyIdAndIsDeletedFalse(companyId);
                totalChargers = chargerRepository.countByCompanyId(companyId);
                availableNow = chargerRepository.countByCompanyIdAndState(companyId, ChargerState.AVAILABLE);
                occupied = transactionRepository.countByCompanyIdAndEndTimeIsNull(companyId);
                faulted = chargerRepository.countByCompanyIdAndState(companyId, ChargerState.FAULTED) + chargerRepository.countByCompanyIdAndState(companyId, ChargerState.PARTIALLY_FAULTED);
                offline = chargerRepository.countByCompanyIdAndState(companyId, ChargerState.OFFLINE);
                energyKwh = transactionRepository.getTotalEnergyByCompanyId(companyId);
                revenue = transactionRepository.getTotalRevenueByCompanyId(companyId);
            }
        }

        return SiteOverviewResponse.builder()
                .totalSites(totalSites).totalChargers(totalChargers).availableNow(availableNow)
                .occupied(occupied).faulted(faulted).offline(offline)
                .energyKwh(energyKwh == null ? 0.0 : energyKwh)
                .revenue(revenue == null ? BigDecimal.ZERO : revenue).build();
    }

    @Override
    public PageResponse<SiteInfrastructureResponse> getInfrastructure(SiteFilterRequest request, Integer page, Integer size, String sortBy, String sortDirection, Integer days, LocalDate startDate, LocalDate endDate) {
        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        Pageable pageable = CommonPageUtil.buildPageable(page, size, sortBy, sortDirection, "createdAt", "id", Sort.Direction.DESC);
        Page<Site> sitePage = siteRepository.findAll(TenantSecurityUtil.tenantScopedSpec(SiteSpecification.search(companyId, request, TenantSecurityUtil.isGlobalSuperAdmin())), pageable);
        return CommonPageUtil.toPageResponse(sitePage, site -> buildInfrastructureResponse(site, days, startDate, endDate));
    }

    @Override
    public List<SiteHealthRankingResponse> getHealthRanking() {
        Long siteId = TenantContext.getCurrentSite();
        List<Site> sites = TenantSecurityUtil.isGlobalSuperAdmin()
                ? (siteId != null ? siteRepository.findAllById(List.of(siteId)) : siteRepository.findAllByIsDeletedFalse())
                : (siteId != null ? siteRepository.findAllById(List.of(siteId)) : siteRepository.findAllByCompanyIdAndIsDeletedFalse(TenantSecurityUtil.currentCompanyIdOrFail()));

        return sites.stream()
                .map(this::buildHealthRankingResponse)
                .sorted(Comparator.comparing(SiteHealthRankingResponse::getHealthScore).reversed())
                .toList();
    }

    @Override
    public List<SiteDistributionResponse> getDistribution() {
        Long siteId = TenantContext.getCurrentSite();
        List<Site> sites = TenantSecurityUtil.isGlobalSuperAdmin()
                ? (siteId != null ? siteRepository.findAllById(List.of(siteId)) : siteRepository.findAllByIsDeletedFalse())
                : (siteId != null ? siteRepository.findAllById(List.of(siteId)) : siteRepository.findAllByCompanyIdAndIsDeletedFalse(TenantSecurityUtil.currentCompanyIdOrFail()));

        return sites.stream().flatMap(site -> {
            List<Charger> chargers = TenantSecurityUtil.isGlobalSuperAdmin()
                    ? chargerRepository.findAllBySiteId(site.getId())
                    : chargerRepository.findAllByCompanyIdAndSiteId(TenantSecurityUtil.currentCompanyIdOrFail(), site.getId());

            return chargers.stream()
                    .filter(c -> site.getAddress() != null && site.getAddress().getLatitude() != null && site.getAddress().getLongitude() != null)
                    .map(c -> SiteDistributionResponse.builder()
                            .siteId(site.getId()).siteName(site.getSiteName()).chargerId(c.getId())
                            .latitude(site.getAddress().getLatitude()).longitude(site.getAddress().getLongitude())
                            .chargerState(c.getState()).build());
        }).toList();
    }

    @Override
    @SuppressWarnings("unchecked")
    public List<EnergyKpiResponse> getEnergyTrend(Long siteId, Integer days, LocalDate startDate, LocalDate endDate) {
        if (startDate != null || endDate != null) {
            return (List<EnergyKpiResponse>) kpiService.getEnergyConsumptionKpiBySite(siteId, startDate, endDate, null);
        }
        return (List<EnergyKpiResponse>) kpiService.getEnergyConsumptionKpiBySite(siteId, days == null || days <= 0 ? 30 : days, null);
    }

    private SiteInfrastructureResponse buildInfrastructureResponse(Site site, Integer days, LocalDate startDate, LocalDate endDate) {
        Long siteId = site.getId();
        if (days == null && startDate == null && endDate == null) {
            boolean isAdmin = TenantSecurityUtil.isGlobalSuperAdmin();
            Long companyId = isAdmin ? null : TenantSecurityUtil.currentCompanyIdOrFail();
            List<Charger> chargers = isAdmin ? chargerRepository.findAllBySiteId(siteId) : chargerRepository.findAllByCompanyIdAndSiteId(companyId, siteId);
            List<String> chargerIds = chargers.stream().map(Charger::getId).toList();

            long total = chargers.size();
            long available = chargers.stream().filter(c -> c.getState() == ChargerState.AVAILABLE).count();
            long faulted = chargers.stream().filter(c -> c.getState() == ChargerState.FAULTED || c.getState() == ChargerState.PARTIALLY_FAULTED).count();
            long offline = chargers.stream().filter(c -> c.getState() == ChargerState.OFFLINE).count();
            long occupied = chargerIds.isEmpty() ? 0L : transactionRepository.countByChargerIdInAndEndTimeIsNull(chargerIds);

            BigDecimal revenue = transactionRepository.getTotalRevenueBySiteIdJoin(siteId);
            Double energy = transactionRepository.getTotalEnergyBySiteIdJoin(siteId);
            double health = calculateHealthScore(chargers);

            return SiteInfrastructureResponse.builder()
                    .siteId(siteId).siteName(site.getSiteName()).status(determineStatus(health))
                    .totalChargers(total).available(available).occupied(occupied).faulted(faulted).offline(offline)
                    .uptimePercentage(round(total == 0 ? 0 : ((double) (total - offline) / total) * 100))
                    .occupancyPercentage(round(total == 0 ? 0 : ((double) occupied / total) * 100))
                    .healthScore(round(health)).alertCount(alertRepository.countBySiteIdAndResolvedFalse(siteId))
                    .revenue(revenue == null ? BigDecimal.ZERO : revenue)
                    .energyConsumed(energy == null ? 0.0 : round(energy)).build();
        } else {
            DateRange range = resolveDateRange(days, startDate, endDate, 30);
            SiteUtilizationResponse util = siteHealthSnapshotRepository.getAverageUtilizationBySiteIdAndSnapshotTimeAfter(siteId, range.start(), range.end());
            Double health = siteHealthSnapshotRepository.getAverageHealthScoreBySiteIdAndSnapshotTimeAfter(siteId, range.start(), range.end());
            Double uptime = siteHealthSnapshotRepository.getAverageUptimeBySiteIdAndSnapshotTimeAfter(siteId, range.start(), range.end());
            Double occupancy = siteHealthSnapshotRepository.getAverageOccupancyBySiteIdAndSnapshotTimeAfter(siteId, range.start(), range.end());
            LocalDateTime ldtStart = LocalDateTime.ofInstant(range.start(), ZoneOffset.UTC);
            LocalDateTime ldtEnd = LocalDateTime.ofInstant(range.end(), ZoneOffset.UTC);
            BigDecimal revenue = transactionRepository.getTotalRevenueBySiteIdAndEndTimeAfter(siteId, ldtStart, ldtEnd);
            Double energy = transactionRepository.getTotalEnergyBySiteIdAndEndTimeAfter(siteId, ldtStart, ldtEnd);

            return SiteInfrastructureResponse.builder()
                    .siteId(siteId).siteName(site.getSiteName()).status(determineStatus(health != null ? health : 0.0))
                    .totalChargers(chargerRepository.countBySiteId(siteId))
                    .available(util != null && util.getAvailable() != null ? util.getAvailable().longValue() : 0L)
                    .occupied(util != null && util.getOccupied() != null ? util.getOccupied().longValue() : 0L)
                    .faulted(util != null && util.getFaulted() != null ? util.getFaulted().longValue() : 0L)
                    .offline(util != null && util.getOffline() != null ? util.getOffline().longValue() : 0L)
                    .uptimePercentage(round(uptime != null ? uptime : 0.0))
                    .occupancyPercentage(round(occupancy != null ? occupancy : 0.0))
                    .healthScore(round(health != null ? health : 0.0))
                    .revenue(revenue == null ? BigDecimal.ZERO : revenue)
                    .energyConsumed(round(energy != null ? energy : 0.0))
                    .alertCount(alertRepository.countBySiteIdAndCreatedAtBetweenAndResolvedFalse(siteId, ldtStart, ldtEnd)).build();
        }
    }

    private String determineStatus(double health) {
        return health >= 90 ? "HEALTHY" : health >= 70 ? "WARNING" : "CRITICAL";
    }

    private DateRange resolveDateRange(Integer days, LocalDate startDate, LocalDate endDate, int defaultDays) {
        boolean hasStart = startDate != null;
        boolean hasEnd = endDate != null;
        if (hasStart != hasEnd) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "startDate and endDate must be provided together");
        }
        if (hasStart) {
            if (startDate.isAfter(endDate)) {
                throw new CustomException(HttpStatus.BAD_REQUEST, "startDate must be before or equal to endDate");
            }
            return new DateRange(
                    startDate.atStartOfDay(UTC_ZONE).toInstant(),
                    endDate.plusDays(1).atStartOfDay(UTC_ZONE).toInstant()
            );
        }

        int resolvedDays = days == null ? defaultDays : days;
        if (resolvedDays < 0) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "days must be 0 or a positive number");
        }
        LocalDate today = LocalDate.now(UTC_ZONE);
        LocalDate resolvedStartDate = resolvedDays == 0 ? today : today.minusDays(resolvedDays - 1L);
        return new DateRange(
                resolvedStartDate.atStartOfDay(UTC_ZONE).toInstant(),
                today.plusDays(1).atStartOfDay(UTC_ZONE).toInstant()
        );
    }

    private record DateRange(Instant start, Instant end) {
    }

    public double calculateHealthScore(List<Charger> chargers) {
        if (chargers.isEmpty()) return 0.0;
        double total = chargers.stream().mapToDouble(c -> switch (c.getState()) {
            case AVAILABLE -> 100; case CHARGING -> 95; case PARTIALLY_FAULTED -> 60;
            case UNAVAILABLE -> 50; case FAULTED -> 20; case OFFLINE -> 10;
        }).sum();
        return total / chargers.size();
    }

    private double round(double v) { return Math.round(v * 100.0) / 100.0; }

    private SiteHealthRankingResponse buildHealthRankingResponse(Site site) {
        List<Charger> chargers = TenantSecurityUtil.isGlobalSuperAdmin() ? chargerRepository.findAllBySiteId(site.getId()) : chargerRepository.findAllByCompanyIdAndSiteId(TenantSecurityUtil.currentCompanyIdOrFail(), site.getId());
        double health = calculateHealthScore(chargers);
        return SiteHealthRankingResponse.builder().siteId(site.getId()).siteName(site.getSiteName()).healthScore(round(health)).status(determineStatus(health)).build();
    }

    public void detectHealthDegradation(Site site, Double currentHealth, List<Charger> chargers) {
        siteHealthSnapshotRepository.findTopBySiteIdAndSnapshotTimeAfterOrderBySnapshotTimeDesc(site.getId(), Instant.now().minus(20, ChronoUnit.MINUTES)).ifPresent(prev -> {
            double drop = prev.getHealthScore() - currentHealth;
            if (drop >= 5) {
                healthDegradationRepository.save(HealthDegradation.builder()
                        .companyId(site.getCompanyId()).siteId(site.getId())
                        .previousHealthScore(prev.getHealthScore()).currentHealthScore(currentHealth)
                        .healthDropPercentage(round(drop)).reason(determineDegradationReason(chargers)).build());
            }
        });
    }

    private HealthDegradationReason determineDegradationReason(List<Charger> chargers) {
        if (chargers.stream().anyMatch(c -> c.getState() == ChargerState.OFFLINE)) return HealthDegradationReason.OFFLINE_CHARGERS;
        if (chargers.stream().anyMatch(c -> c.getState() == ChargerState.FAULTED || c.getState() == ChargerState.PARTIALLY_FAULTED)) return HealthDegradationReason.HIGH_FAULT_RATE;
        if (chargers.stream().anyMatch(c -> c.getState() == ChargerState.UNAVAILABLE)) return HealthDegradationReason.HIGH_UNAVAILABILITY;
        return HealthDegradationReason.UNKNOWN;
    }

    @Override
    public List<HealthDegradationResponse> getHealthDegradation() {
        List<HealthDegradation> events = TenantSecurityUtil.isGlobalSuperAdmin() ? healthDegradationRepository.findTop20ByOrderByCreatedAtDesc() : healthDegradationRepository.findTop20ByCompanyIdOrderByCreatedAtDesc(TenantSecurityUtil.currentCompanyIdOrFail());
        Map<Long, String> siteNames = siteRepository.findAllById(events.stream().map(HealthDegradation::getSiteId).distinct().toList()).stream().collect(Collectors.toMap(Site::getId, Site::getSiteName));

        return events.stream().map(e -> HealthDegradationResponse.builder()
                .siteId(e.getSiteId()).siteName(siteNames.getOrDefault(e.getSiteId(), "Unknown Site"))
                .previousHealthScore(e.getPreviousHealthScore()).currentHealthScore(e.getCurrentHealthScore())
                .healthDropPercentage(round(e.getHealthDropPercentage())).reason(e.getReason()).createdAt(e.getCreatedAt()).build()).toList();
    }

    @Override
    public List<SiteHealthTrendResponse> getHealthTrend(Long siteId, Integer days, LocalDate startDate, LocalDate endDate) {
        DateRange range = resolveDateRange(days, startDate, endDate, 7);
        return siteHealthSnapshotRepository.findByCompanyIdAndSiteIdAndSnapshotTimeBetweenOrderBySnapshotTimeAsc(TenantSecurityUtil.currentCompanyIdOrFail(), siteId, range.start(), range.end()).stream()
                .map(s -> SiteHealthTrendResponse.builder()
                        .snapshotTime(s.getSnapshotTime()).healthScore(round(s.getHealthScore()))
                        .uptimePercentage(round(s.getUptimePercentage())).occupancyPercentage(round(s.getOccupancyPercentage()))
                        .availableChargers(s.getAvailableChargers()).occupiedChargers(s.getOccupiedChargers())
                        .faultedChargers(s.getFaultedChargers()).offlineChargers(s.getOfflineChargers()).build()).toList();
    }

    @Override
    public SiteUtilizationResponse getUtilization(Long siteId, Integer days, LocalDate startDate, LocalDate endDate) {
        DateRange range = resolveDateRange(days, startDate, endDate, 0);
        SiteUtilizationResponse res = siteHealthSnapshotRepository.getUtilization(TenantSecurityUtil.currentCompanyIdOrFail(), siteId == null ? TenantContext.getCurrentSite() : siteId, range.start(), range.end());
        if (res == null || res.getAvailable() == null) return SiteUtilizationResponse.builder().available(0.0).occupied(0.0).faulted(0.0).offline(0.0).build();
        res.setAvailable(round(res.getAvailable())); res.setOccupied(round(res.getOccupied())); res.setFaulted(round(res.getFaulted())); res.setOffline(round(res.getOffline()));
        return res;
    }

    @Override
    public List<ChargerDetailsResponse> getChargerDetailsByStatus(String status) {
        List<Charger> chargers = chargerRepository.findAll(TenantSecurityUtil.tenantScopedSpec(null));
        List<Charger> filtered = switch (status.toUpperCase()) {
            case "TOTAL" -> chargers;
            case "AVAILABLE" -> chargers.stream().filter(c -> c.getState() == ChargerState.AVAILABLE).toList();
            case "FAULTED" -> chargers.stream().filter(c -> c.getState() == ChargerState.FAULTED || c.getState() == ChargerState.PARTIALLY_FAULTED).toList();
            case "OFFLINE" -> chargers.stream().filter(c -> c.getState() == ChargerState.OFFLINE).toList();
            case "OCCUPIED", "CHARGING" -> {
                List<String> ids = chargers.stream().map(Charger::getId).toList();
                if (ids.isEmpty()) yield List.of();
                List<String> occupied = transactionRepository.findActiveChargerIdsByChargerIdIn(ids);
                yield chargers.stream().filter(c -> occupied.contains(c.getId())).toList();
            }
            default -> List.of();
        };

        if (filtered.isEmpty()) return List.of();
        Map<String, List<ConnectorStatus>> connMap = connectorStatusRepository.findAllByChargerIdIn(filtered.stream().map(Charger::getId).toList()).stream().collect(Collectors.groupingBy(ConnectorStatus::getChargerId));
        return filtered.stream().map(c -> ChargerDetailsResponse.builder().charger(chargerMapper.chargerEntityToChargerResponse(c)).connectors(connectorMapper.connectorStatusListToConnectorStatusResponseList(connMap.getOrDefault(c.getId(), List.of()))).build()).toList();
    }

    @Override
    public List<SiteChargerDetailsResponse> getSiteGroupedChargerDetails(String status) {
        List<Site> sites = siteRepository.findAll(TenantSecurityUtil.tenantScopedSpec(null));
        if (sites.isEmpty()) return List.of();
        Map<Long, List<ChargerDetailsResponse>> grouped = getChargerDetailsByStatus(status).stream().filter(cd -> cd.getCharger().getSiteId() != null).collect(Collectors.groupingBy(cd -> cd.getCharger().getSiteId()));
        return sites.stream().map(s -> SiteChargerDetailsResponse.builder().siteId(s.getId()).siteName(s.getSiteName()).chargers(grouped.getOrDefault(s.getId(), List.of())).build()).sorted(Comparator.comparing(SiteChargerDetailsResponse::getSiteName)).toList();
    }
}
