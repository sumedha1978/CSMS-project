package com.cstech.cms.service.impl;

import com.cstech.cms.dto.analytics.HealthCardsResponse;
import com.cstech.cms.dto.analytics.HealthOverviewResponse;
import com.cstech.cms.dto.analytics.HealthTrendDailyResponse;
import com.cstech.cms.dto.analytics.HealthTrendHourlyResponse;
import com.cstech.cms.dto.analytics.HealthVsRevenueDailyResponse;
import com.cstech.cms.dto.analytics.HealthVsRevenueHourlyResponse;
import com.cstech.cms.dto.analytics.HealthVsRevenueResponse;
import com.cstech.cms.dto.analytics.SiteAlertsSummaryResponse;
import com.cstech.cms.dto.analytics.SiteUtilizationHeatmapResponse;
import com.cstech.cms.dto.analytics.TopIssueResponse;
import com.cstech.cms.entity.Charger;
import com.cstech.cms.entity.ChargerAlertSummary;
import com.cstech.cms.entity.Company;
import com.cstech.cms.entity.Site;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.repository.AlertRepository;
import com.cstech.cms.repository.ChargerAlertSummaryRepository;
import com.cstech.cms.repository.ChargerRepository;
import com.cstech.cms.repository.CompanyRepository;
import com.cstech.cms.repository.SiteHealthSnapshotRepository;
import com.cstech.cms.repository.SiteRepository;
import com.cstech.cms.repository.TransactionRepository;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.service.AnalyticsService;
import com.cstech.cms.service.SiteTelemetryService;
import com.cstech.cms.utility.CommonPageUtil;
import com.cstech.cms.utility.TenantSecurityUtil;

import static java.util.Objects.requireNonNullElse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.DateTimeException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor
public class AnalyticsServiceImpl implements AnalyticsService {

    private final SiteRepository siteRepository;
    private final ChargerRepository chargerRepository;
    private final TransactionRepository transactionRepository;
    private final AlertRepository alertRepository;
    private final SiteHealthSnapshotRepository snapshotRepository;
    private final SiteTelemetryService siteTelemetryService;
    private final CompanyRepository companyRepository;
    private final ChargerAlertSummaryRepository chargerAlertSummaryRepository;

    private static final ZoneId DEFAULT_KPI_ZONE = ZoneId.of("UTC");
    private static final DateTimeFormatter OFFSET_TIMESTAMP_FORMATTER = DateTimeFormatter.ISO_OFFSET_DATE_TIME;

    public HealthCardsResponse getHealthCards(Long siteId, Integer days) {
        return getHealthCards(siteId, days, null, null);
    }

    @Override
    public HealthCardsResponse getHealthCards(Long siteId, Integer days, LocalDate startDate, LocalDate endDate) {
        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        DateRange range = resolveDateRange(days, startDate, endDate, DEFAULT_KPI_ZONE);
        Instant startInstant = range.startUtc();
        Instant endInstant = range.endUtc();
        LocalDateTime startLdt = LocalDateTime.ofInstant(startInstant, ZoneOffset.UTC);
        LocalDateTime endLdt = LocalDateTime.ofInstant(endInstant, ZoneOffset.UTC);

        List<Site> sites = getScopedSites(companyId, siteId);
        
        long totalSites = sites.size();
        long healthy = 0, warning = 0, critical = 0;

        for (Site site : sites) {
            List<Charger> chargers = chargerRepository.findAllBySiteId(site.getId());
            double health = siteTelemetryService.calculateHealthScore(chargers);
            if (health >= 90) healthy++;
            else if (health >= 70) warning++;
            else critical++;
        }

        // Current Period
        Double avgUptime = snapshotRepository.getAverageUptimeFiltered(companyId, siteId, startInstant, endInstant);
        Double avgOccupancy = snapshotRepository.getAverageOccupancyFiltered(companyId, siteId, startInstant, endInstant);
        BigDecimal revenue = transactionRepository.getTotalRevenueFiltered(companyId, siteId, startLdt, endLdt);
        Double energy = transactionRepository.getTotalEnergyFiltered(companyId, siteId, startLdt, endLdt);

        double curUptime = avgUptime != null ? avgUptime : 0.0;
        double curOccupancy = avgOccupancy != null ? avgOccupancy : 0.0;
        BigDecimal curRevenue = revenue != null ? revenue : BigDecimal.ZERO;
        double curEnergy = energy != null ? energy : 0.0;

        // Previous period uses same date count immediately before current range.
        Instant prevStartInstant = range.startDate().minusDays(range.days()).atStartOfDay(DEFAULT_KPI_ZONE).toInstant();
        LocalDateTime prevStartLdt = LocalDateTime.ofInstant(prevStartInstant, ZoneOffset.UTC);
        LocalDateTime prevEndLdt = startLdt;

        Double prevAvgUptime = snapshotRepository.getAverageUptimeFiltered(companyId, siteId, prevStartInstant, startInstant);
        Double prevAvgOccupancy = snapshotRepository.getAverageOccupancyFiltered(companyId, siteId, prevStartInstant, startInstant);
        BigDecimal prevPeriodRevenue = transactionRepository.getTotalRevenueFiltered(companyId, siteId, prevStartLdt, prevEndLdt);
        Double prevPeriodEnergy = transactionRepository.getTotalEnergyFiltered(companyId, siteId, prevStartLdt, prevEndLdt);

        // Previous Period Calculations
        double prevUptime = prevAvgUptime != null ? prevAvgUptime : 0.0;
        double prevOccupancy = prevAvgOccupancy != null ? prevAvgOccupancy : 0.0;
        BigDecimal prevRevenue = prevPeriodRevenue != null ? prevPeriodRevenue : BigDecimal.ZERO;
        double prevEnergy = prevPeriodEnergy != null ? prevPeriodEnergy : 0.0;

        // Enforce logical bounds for percentages
        prevUptime = Math.max(0.0, Math.min(100.0, prevUptime));
        prevOccupancy = Math.max(0.0, Math.min(100.0, prevOccupancy));

        // Changes
        double uptimeChange = calculateChange(curUptime, prevUptime);
        double utilizationChange = calculateChange(curOccupancy, prevOccupancy);
        double revenueChange = calculateBigDecimalChange(curRevenue, prevRevenue);
        double energyChange = calculateChange(curEnergy, prevEnergy);

        return HealthCardsResponse.builder()
                .totalSites(totalSites)
                .healthySites(healthy)
                .warningSites(warning)
                .criticalSites(critical)
                .averageUptime(round(curUptime))
                .uptime(round(curUptime))
                .uptimeChange(round(uptimeChange))
                .utilization(round(curOccupancy))
                .utilizationChange(round(utilizationChange))
                .totalRevenue(curRevenue)
                .revenueChange(round(revenueChange))
                .totalEnergyConsumption(round(curEnergy))
                .energyDelivered(round(curEnergy))
                .energyChange(round(energyChange))
                .build();
    }

    private double calculateChange(double current, double previous) {
        if (previous <= 0.0) {
            return current > 0.0 ? 100.0 : 0.0;
        }
        return ((current - previous) / previous) * 100.0;
    }

    private double calculateBigDecimalChange(BigDecimal current, BigDecimal previous) {
        if (previous == null || previous.compareTo(BigDecimal.ZERO) <= 0) {
            return (current != null && current.compareTo(BigDecimal.ZERO) > 0) ? 100.0 : 0.0;
        }
        BigDecimal diff = current.subtract(previous);
        return diff.divide(previous, 4, java.math.RoundingMode.HALF_UP).doubleValue() * 100.0;
    }

    @Override
    public List<?> getHealthTrend(Long siteId, Integer days, LocalDate startDate, LocalDate endDate, String timezone) {
        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        ZoneId zone = resolveZone(timezone, siteId, companyId);
        DateRange range = resolveDateRange(days, startDate, endDate, zone);

        if (!range.custom() && range.requestedDays() == 0) {
            return getHourlyHealthTrend(companyId, siteId, zone, range.startUtc(), range.endUtc());
        } else {
            return getDailyHealthTrend(companyId, siteId, zone, range.startUtc(), range.endUtc(), range.days(), range.startDate());
        }
    }

    public List<?> getHealthTrend(Long siteId, Integer days, String timezone) {
        return getHealthTrend(siteId, days, null, null, timezone);
    }

    private List<HealthTrendHourlyResponse> getHourlyHealthTrend(Long companyId, Long siteId, ZoneId zone, Instant startUtc, Instant endUtc) {
        List<Object[]> rows = snapshotRepository.aggregateHourlyHealth(companyId, siteId, startUtc, endUtc);
        Map<Instant, Double> dataMap = rows.stream()
                .collect(Collectors.toMap(
                        row -> toInstant(row[0]),
                        row -> toDouble(row[1])
                ));

        List<HealthTrendHourlyResponse> results = new ArrayList<>();
        Instant current = startUtc;
        Double lastKnownScore = 100.0;

        for (int i = 0; i <= 24; i++) {
            String label = formatOffsetTimestamp(current, zone);
            Double value = dataMap.get(current);
            
            if (value != null) {
                lastKnownScore = value;
            }
            
            // Use last known score if available, otherwise default to 100.0
            results.add(new HealthTrendHourlyResponse(label, round(lastKnownScore)));
            
            current = current.plus(1, ChronoUnit.HOURS);
        }
        return results;
    }

    private List<HealthTrendDailyResponse> getDailyHealthTrend(Long companyId, Long siteId, ZoneId zone, Instant startUtc, Instant endUtc, int days, LocalDate startDate) {
        List<Object[]> rows = snapshotRepository.aggregateDailyHealth(companyId, siteId, startUtc, endUtc, zone.getId());
        Map<LocalDate, Double> dataMap = rows.stream()
                .collect(Collectors.toMap(row -> toLocalDate(row[0]), row -> toDouble(row[1])));

        List<HealthTrendDailyResponse> results = new ArrayList<>();
        Double lastKnownScore = 100.0;

        for (int i = 0; i < days; i++) {
            LocalDate date = startDate.plusDays(i);
            Double value = dataMap.get(date);
            
            if (value != null) {
                lastKnownScore = value;
            }
            
            // Use last known score if available, otherwise default to 100.0
            results.add(new HealthTrendDailyResponse(date, round(lastKnownScore)));
        }
        return results;
    }

    @Override
    public HealthOverviewResponse getHealthOverview(Long siteId, Integer days, LocalDate startDate, LocalDate endDate) {
        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        requireAccessibleSite(siteId, companyId);
        DateRange range = resolveDateRange(days, startDate, endDate, DEFAULT_KPI_ZONE);
        Instant startInstant = range.startUtc();
        Instant endInstant = range.endUtc();
        LocalDateTime startLdt = LocalDateTime.ofInstant(startInstant, ZoneOffset.UTC);
        LocalDateTime endLdt = LocalDateTime.ofInstant(endInstant, ZoneOffset.UTC);

        // Average health score from snapshot table
        Double avgHealthScore = snapshotRepository.getAverageHealthScoreFiltered(companyId, siteId, startInstant, endInstant);
        double healthScore = avgHealthScore != null ? round(avgHealthScore) : 100.0;
        String status = determineOverviewStatus(healthScore);

        // Active critical and warning alerts count
        long criticalAlerts = alertRepository.countAlertsFiltered(companyId, siteId, com.cstech.cms.enums.AlertSeverity.CRITICAL, startLdt, endLdt);
        long warningAlerts = alertRepository.countAlertsFiltered(companyId, siteId, com.cstech.cms.enums.AlertSeverity.WARNING, startLdt, endLdt);
        long totalAlerts = criticalAlerts + warningAlerts;

        // Recommendations logic based on charger offline / faulted counts in snapshots
        Double avgOffline = 0.0;
        Double avgFaulted = 0.0;
        com.cstech.cms.dto.siteTelemetry.SiteUtilizationResponse utilization = snapshotRepository.getUtilization(companyId, siteId, startInstant, endInstant);
        if (utilization != null) {
            avgOffline = utilization.getOffline();
            avgFaulted = utilization.getFaulted();
        }

        List<String> recommendations = new ArrayList<>();
        if (criticalAlerts > 0 || (avgFaulted != null && avgFaulted > 0.1)) {
            recommendations.add("Resolve charger faults");
        }
        if (avgOffline != null && avgOffline > 0.1) {
            recommendations.add("Reduce offline duration");
        }
        if (warningAlerts > 0) {
            recommendations.add("Review transaction failures");
        }
        
        // If empty, supply default set
        if (recommendations.isEmpty()) {
            recommendations.add("Resolve charger faults");
            recommendations.add("Reduce offline duration");
            recommendations.add("Review transaction failures");
        }

        return HealthOverviewResponse.builder()
                .healthScore(healthScore)
                .status(status)
                .criticalAlerts(criticalAlerts)
                .warningAlerts(warningAlerts)
                .totalAlerts(totalAlerts)
                .recommendations(recommendations)
                .build();
    }

    public HealthOverviewResponse getHealthOverview(Long siteId, Integer days) {
        return getHealthOverview(siteId, days, null, null);
    }

    private String determineOverviewStatus(double score) {
        if (score >= 90.0) return "EXCELLENT";
        if (score >= 75.0) return "GOOD";
        if (score >= 60.0) return "WARNING";
        return "CRITICAL";
    }

    @Override
    public PageResponse<TopIssueResponse> getTopIssues(Long siteId, Integer days, LocalDate startDate, LocalDate endDate, String search, Integer page, Integer size) {
        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        requireAccessibleSite(siteId, companyId);
        DateRange range = resolveDateRange(days, startDate, endDate, DEFAULT_KPI_ZONE);
        Instant startInstant = range.startUtc();
        Instant endInstant = range.endUtc();
        LocalDateTime startLdt = LocalDateTime.ofInstant(startInstant, ZoneOffset.UTC);
        LocalDateTime endLdt = LocalDateTime.ofInstant(endInstant, ZoneOffset.UTC);

        String searchCriteria = (search != null && !search.isBlank()) ? "%" + search.toLowerCase() + "%" : null;
        
        Pageable pageable = PageRequest.of(page != null ? page : 0, size != null ? size : 10);
        Page<TopIssueResponse> issuePage = alertRepository.findTopIssues(companyId, siteId, startLdt, endLdt, searchCriteria, pageable);
        
        // Compute total chargers in the current scope
        long totalChargers;
        if (siteId != null) {
            totalChargers = chargerRepository.countBySiteId(siteId);
        } else if (companyId != null) {
            totalChargers = chargerRepository.countByCompanyId(companyId);
        } else {
            totalChargers = chargerRepository.count();
        }
        final long finalTotalChargers = Math.max(1L, totalChargers);

        return CommonPageUtil.toPageResponse(issuePage, item -> {
            item.setIssue(item.getErrorCode());
            
            // 1. Base Impact
            com.cstech.cms.enums.IssueBaseImpact baseImpactConfig = com.cstech.cms.enums.IssueBaseImpact.fromErrorCode(item.getErrorCode());
            double baseImpact = baseImpactConfig.getBaseImpact();
            
            // 2. Frequency Multiplier
            long count = item.getCount() != null ? item.getCount() : 0L;
            double freqMultiplier = calculateFrequencyMultiplier(count);
            
            // 3. Scope Multiplier
            long affectedChargers = item.getAffectedChargersCount() != null ? item.getAffectedChargersCount() : 0L;
            double affectedChargersPercentage = (affectedChargers * 100.0) / finalTotalChargers;
            double scopeMultiplier = calculateScopeMultiplier(affectedChargersPercentage);
            
            // 4. Duration Multiplier
            // Use actual active lifetime:
            // - if still active: now - firstOccurrence
            // - if resolved: resolvedAt - firstOccurrence (or fallback to latestOccurrence - firstOccurrence)
            double durationMultiplier = 1.0;
            Long activeDurationMinutes = null;
            if (item.getFirstOccurrence() != null) {
                boolean isStillActive = item.getResolved() == null || !item.getResolved();
                long minutes;
                if (isStillActive) {
                    LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
                    minutes = ChronoUnit.MINUTES.between(item.getFirstOccurrence(), now);
                    // Fallback to min/max if system clock has issues or is negative
                    if (minutes < 0 && item.getLatestOccurrence() != null) {
                        minutes = ChronoUnit.MINUTES.between(item.getFirstOccurrence(), item.getLatestOccurrence());
                    }
                } else {
                    LocalDateTime endTime = item.getLatestResolvedAt() != null ? item.getLatestResolvedAt() : item.getLatestOccurrence();
                    if (endTime != null) {
                        minutes = ChronoUnit.MINUTES.between(item.getFirstOccurrence(), endTime);
                    } else {
                        minutes = 0L;
                    }
                }
                activeDurationMinutes = Math.max(0L, minutes);
                double hours = activeDurationMinutes / 60.0;
                durationMultiplier = calculateDurationMultiplier(hours);
            }
            
            // 5. Final Formula (clamped between 0 and -25)
            double rawImpact = baseImpact * freqMultiplier * scopeMultiplier * durationMultiplier;
            double healthImpact = -Math.min(25.0, Math.max(0.0, rawImpact));
            
            item.setHealthImpact(healthImpact);
            
            // Expose calculation components for easier debugging
            item.setBaseImpact(baseImpact);
            item.setFrequencyMultiplier(freqMultiplier);
            item.setScopeMultiplier(scopeMultiplier);
            item.setDurationMultiplier(durationMultiplier);
            item.setTotalChargers(finalTotalChargers);
            item.setAffectedChargersPercentage(round(affectedChargersPercentage));
            item.setActiveDurationMinutes(activeDurationMinutes);
            
            // 6. Severity (derived from healthImpact AND operational context)
            item.setSeverity(determineSeverity(healthImpact, item.getType(), item.getErrorCode(), item.getAffectedSitesCount()));
            
            return item;
        });
    }

    public PageResponse<TopIssueResponse> getTopIssues(Long siteId, Integer days, String search, Integer page, Integer size) {
        return getTopIssues(siteId, days, null, null, search, page, size);
    }

    private double calculateFrequencyMultiplier(long count) {
        if (count <= 5) {
            return 1.0;
        } else if (count <= 20) {
            return 1.2;
        } else if (count <= 50) {
            return 1.5;
        } else if (count <= 100) {
            return 1.8;
        } else {
            return 2.0;
        }
    }

    private double calculateScopeMultiplier(double percentage) {
        if (percentage <= 10.0) {
            return 1.0;
        } else if (percentage <= 25.0) {
            return 1.2;
        } else if (percentage <= 50.0) {
            return 1.5;
        } else {
            return 2.0;
        }
    }

    private double calculateDurationMultiplier(double hours) {
        if (hours < 1.0) {
            return 1.0;
        } else if (hours <= 6.0) {
            return 1.2;
        } else if (hours <= 24.0) {
            return 1.5;
        } else {
            return 2.0;
        }
    }

    private String determineSeverity(double healthImpact, com.cstech.cms.enums.AlertType type, String errorCode, Long affectedSitesCount) {
        // Base severity derived from healthImpact
        String baseSeverity;
        if (healthImpact < -18.0) {
            baseSeverity = "CRITICAL";
        } else if (healthImpact < -12.0) {
            baseSeverity = "MAJOR";
        } else if (healthImpact < -5.0) {
            baseSeverity = "WARNING";
        } else {
            baseSeverity = "INFO";
        }

        // Operational Context check
        if (errorCode != null) {
            String code = errorCode.toUpperCase();
            // Emergency stops and power failures are critical to charger operation
            if (code.contains("EMERGENCY") || code.contains("POWER")) {
                return "CRITICAL";
            }
            // Communication/Security issues are major operational disruptions
            if (code.contains("COMMUNICATION") || code.contains("SECURITY")) {
                if (!"CRITICAL".equals(baseSeverity)) {
                    return "MAJOR";
                }
            }
        }

        // If it's a warning but affects multiple sites, it's major system-wide
        if (affectedSitesCount != null && affectedSitesCount > 1) {
            if ("WARNING".equals(baseSeverity)) {
                return "MAJOR";
            }
        }

        return baseSeverity;
    }

    @Override
    public List<?> getHealthVsRevenue(Long siteId, Integer days, LocalDate startDate, LocalDate endDate, String timezone) {
        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        requireAccessibleSite(siteId, companyId);
        ZoneId zone = resolveZone(timezone, siteId, companyId);
        DateRange range = resolveDateRange(days, startDate, endDate, zone);

        if (!range.custom() && range.requestedDays() == 0) {
            return getHourlyHealthVsRevenue(companyId, siteId, zone, range.startUtc(), range.endUtc());
        } else {
            return getDailyHealthVsRevenue(companyId, siteId, zone, range.startUtc(), range.endUtc(), range.days(), range.startDate());
        }
    }

    public List<?> getHealthVsRevenue(Long siteId, Integer days, String timezone) {
        return getHealthVsRevenue(siteId, days, null, null, timezone);
    }

    private List<HealthVsRevenueHourlyResponse> getHourlyHealthVsRevenue(Long companyId, Long siteId, ZoneId zone, Instant startUtc, Instant endUtc) {
        // Health Map
        List<Object[]> healthRows = snapshotRepository.aggregateHourlyHealth(companyId, siteId, startUtc, endUtc);
        Map<Instant, Double> healthMap = healthRows.stream()
                .collect(Collectors.toMap(row -> toInstant(row[0]), row -> toDouble(row[1])));

        // Revenue Map
        LocalDateTime startLdt = LocalDateTime.ofInstant(startUtc, ZoneOffset.UTC);
        LocalDateTime endLdt = LocalDateTime.ofInstant(endUtc, ZoneOffset.UTC);
        List<Object[]> revenueRows = transactionRepository.aggregateHourlyRevenue(companyId, siteId, startLdt, endLdt);
        Map<Instant, BigDecimal> revenueMap = revenueRows.stream()
                .collect(Collectors.toMap(row -> toInstant(row[0]), row -> (BigDecimal) row[1]));

        List<HealthVsRevenueHourlyResponse> results = new ArrayList<>();
        Instant current = startUtc;
        Double lastKnownScore = 100.0;

        for (int i = 0; i <= 24; i++) {
            String label = formatOffsetTimestamp(current, zone);
            
            Double health = healthMap.get(current);
            if (health != null) lastKnownScore = health;
            
            BigDecimal revenue = revenueMap.getOrDefault(current, BigDecimal.ZERO);

            double roundedScore = round(lastKnownScore);
            results.add(HealthVsRevenueHourlyResponse.builder()
                    .timestamp(label)
                    .healthScore(roundedScore)
                    .revenue(revenue)
                    .status(determineStatus(roundedScore))
                    .build());
            
            current = current.plus(1, ChronoUnit.HOURS);
        }
        return results;
    }

    private List<HealthVsRevenueDailyResponse> getDailyHealthVsRevenue(Long companyId, Long siteId, ZoneId zone, Instant startUtc, Instant endUtc, int days, LocalDate startDate) {
        // Health Map
        List<Object[]> healthRows = snapshotRepository.aggregateDailyHealth(companyId, siteId, startUtc, endUtc, zone.getId());
        Map<LocalDate, Double> healthMap = healthRows.stream()
                .collect(Collectors.toMap(row -> toLocalDate(row[0]), row -> toDouble(row[1])));

        // Revenue Map
        LocalDateTime startLdt = LocalDateTime.ofInstant(startUtc, ZoneOffset.UTC);
        LocalDateTime endLdt = LocalDateTime.ofInstant(endUtc, ZoneOffset.UTC);
        List<Object[]> revenueRows = transactionRepository.aggregateDailyRevenue(companyId, siteId, startLdt, endLdt);
        Map<LocalDate, BigDecimal> revenueMap = revenueRows.stream()
                .collect(Collectors.toMap(row -> toLocalDate(row[0]), row -> (BigDecimal) row[1]));

        List<HealthVsRevenueDailyResponse> results = new ArrayList<>();
        Double lastKnownScore = 100.0;

        for (int i = 0; i < days; i++) {
            LocalDate date = startDate.plusDays(i);
            
            Double health = healthMap.get(date);
            if (health != null) lastKnownScore = health;
            
            BigDecimal revenue = revenueMap.getOrDefault(date, BigDecimal.ZERO);

            double roundedScore = round(lastKnownScore);
            results.add(HealthVsRevenueDailyResponse.builder()
                    .date(date)
                    .healthScore(roundedScore)
                    .revenue(revenue)
                    .status(determineStatus(roundedScore))
                    .build());
        }
        return results;
    }

    private List<Site> getScopedSites(Long companyId, Long siteId) {
        if (siteId != null) {
            return List.of(requireAccessibleSite(siteId, companyId));
        }
        if (companyId != null) {
            return siteRepository.findAllByCompanyIdAndIsDeletedFalse(companyId);
        }
        return siteRepository.findAllByIsDeletedFalse();
    }

    private DateRange resolveDateRange(Integer days, LocalDate startDate, LocalDate endDate, ZoneId zone) {
        boolean hasStart = startDate != null;
        boolean hasEnd = endDate != null;
        if (hasStart != hasEnd) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "startDate and endDate must be provided together");
        }
        if (hasStart) {
            if (startDate.isAfter(endDate)) {
                throw new CustomException(HttpStatus.BAD_REQUEST, "startDate must be before or equal to endDate");
            }
            long dayCount = ChronoUnit.DAYS.between(startDate, endDate) + 1;
            if (dayCount > Integer.MAX_VALUE) {
                throw new CustomException(HttpStatus.BAD_REQUEST, "date range is too large");
            }
            return new DateRange(
                    startDate,
                    endDate,
                    startDate.atStartOfDay(zone).toInstant(),
                    endDate.plusDays(1).atStartOfDay(zone).toInstant(),
                    (int) dayCount,
                    true,
                    days
            );
        }

        int resolvedDays = days == null ? 30 : days;
        if (resolvedDays < 0) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "days must be 0 or a positive number");
        }
        LocalDate today = LocalDate.now(zone);
        LocalDate resolvedStartDate = resolvedDays == 0 ? today : today.minusDays(resolvedDays - 1L);
        LocalDate resolvedEndDate = today;
        int dayCount = resolvedDays == 0 ? 1 : resolvedDays;
        return new DateRange(
                resolvedStartDate,
                resolvedEndDate,
                resolvedStartDate.atStartOfDay(zone).toInstant(),
                resolvedEndDate.plusDays(1).atStartOfDay(zone).toInstant(),
                dayCount,
                false,
                resolvedDays
        );
    }

    private record DateRange(
            LocalDate startDate,
            LocalDate endDate,
            Instant startUtc,
            Instant endUtc,
            int days,
            boolean custom,
            int requestedDays
    ) {
    }

    private String determineStatus(double health) {
        return health >= 90 ? "HEALTHY" : health >= 70 ? "WARNING" : "CRITICAL";
    }

    private double round(double v) {
        return Math.round(v * 100.0) / 100.0;
    }

    private ZoneId resolveZone(String requestedTimezone, Long siteId, Long companyId) {
        if (requestedTimezone != null && !requestedTimezone.isBlank()) {
            return parseZone(requestedTimezone);
        }
        if (siteId != null) {
            return siteRepository.findTimezoneById(siteId)
                    .filter(tz -> tz != null && !tz.isBlank())
                    .map(this::parseZone)
                    .orElse(DEFAULT_KPI_ZONE);
        }
        if (companyId != null) {
            return companyRepository.findByIdAndDeletedFalse(companyId)
                    .map(Company::getTimezone)
                    .filter(tz -> tz != null && !tz.isBlank())
                    .map(this::parseZone)
                    .orElse(DEFAULT_KPI_ZONE);
        }
        return DEFAULT_KPI_ZONE;
    }

    private ZoneId parseZone(String timezone) {
        try {
            return ZoneId.of(timezone.trim());
        } catch (DateTimeException ex) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "Invalid timezone. Use an IANA timezone such as Asia/Kolkata");
        }
    }

    private String formatOffsetTimestamp(Instant instant, ZoneId zone) {
        return OFFSET_TIMESTAMP_FORMATTER.format(instant.atZone(zone).toOffsetDateTime());
    }

    private LocalDate toLocalDate(Object value) {
        if (value == null) return null;
        if (value instanceof LocalDate localDate) return localDate;
        if (value instanceof java.sql.Date sqlDate) return sqlDate.toLocalDate();
        if (value instanceof java.sql.Timestamp ts) return ts.toLocalDateTime().toLocalDate();
        if (value instanceof java.time.LocalDateTime ldt) return ldt.toLocalDate();
        
        String str = String.valueOf(value);
        if (str.length() >= 10) {
            try {
                return LocalDate.parse(str.substring(0, 10));
            } catch (Exception e) {
                log.error("Failed to parse date from string: {}", str);
            }
        }
        return LocalDate.parse(str);
    }

    private Double toDouble(Object value) {
        return value == null ? 0.0 : ((Number) value).doubleValue();
    }

    private Instant toInstant(Object value) {
        if (value == null) return null;
        if (value instanceof Instant instant) return instant;
        if (value instanceof java.sql.Timestamp ts) return ts.toInstant();
        if (value instanceof java.time.OffsetDateTime odt) return odt.toInstant();
        if (value instanceof java.time.ZonedDateTime zdt) return zdt.toInstant();
        return Instant.parse(String.valueOf(value));
    }

    @Override
    public List<SiteUtilizationHeatmapResponse> getUtilizationHeatmap(Long siteId, Integer days, LocalDate startDate, LocalDate endDate, String timezone) {
        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        requireAccessibleSite(siteId, companyId);
        ZoneId zone = resolveZone(timezone, siteId, companyId);
        DateRange range = resolveDateRange(days, startDate, endDate, zone);

        // Get existing aggregated data from repository (bucketed by local date and hour)
        List<Object[]> rows = snapshotRepository.aggregateUtilizationHeatmap(companyId, siteId, range.startUtc(), range.endUtc(), zone.getId());

        // Map existing data to nested map: date -> hour -> utilization
        Map<LocalDate, Map<Integer, Double>> dataMap = new java.util.HashMap<>();
        for (Object[] row : rows) {
            LocalDate bucketDate = toLocalDate(row[0]);
            int hour = toInteger(row[1]);
            double utilization = round(toDouble(row[2]));
            dataMap.computeIfAbsent(bucketDate, k -> new java.util.HashMap<>()).put(hour, utilization);
        }

        // Build full date x 24-hour matrix for the requested range
        List<SiteUtilizationHeatmapResponse> result = new ArrayList<>();
        LocalDate current = range.startDate();
        while (!current.isAfter(range.endDate())) {
            Map<Integer, Double> hourlyData = dataMap.getOrDefault(current, new java.util.HashMap<>());
            for (int hour = 0; hour < 24; hour++) {
                double utilization = hourlyData.getOrDefault(hour, 0.0);
                result.add(SiteUtilizationHeatmapResponse.builder()
                        .date(current)
                        .dayOfWeek(current.getDayOfWeek().name())
                        .hour(hour)
                        .utilization(utilization)
                        .build());
            }
            current = current.plusDays(1);
        }

        return result;
    }

    public List<SiteUtilizationHeatmapResponse> getUtilizationHeatmap(Long siteId, Integer days, String timezone) {
        return getUtilizationHeatmap(siteId, days, null, null, timezone);
    }

    private String getDayOfWeekName(int dayNum) {
        return switch (dayNum) {
            case 1 -> "MONDAY";
            case 2 -> "TUESDAY";
            case 3 -> "WEDNESDAY";
            case 4 -> "THURSDAY";
            case 5 -> "FRIDAY";
            case 6 -> "SATURDAY";
            case 7 -> "SUNDAY";
            default -> "UNKNOWN";
        };
    }

    private Map<Integer, LocalDate> calculateMostRecentDatesPerDayOfWeek(Instant startInstant, Instant endInstant, ZoneId zone) {
        Map<Integer, LocalDate> result = new java.util.HashMap<>();
        LocalDate endDate = endInstant.atZone(zone).toLocalDate();
        
        // Work backwards from today to find the most recent occurrence of each day of week
        LocalDate current = endDate;
        while (current.isAfter(startInstant.atZone(zone).toLocalDate().minusDays(1))) {
            int dayOfWeek = current.getDayOfWeek().getValue(); // 1=Monday, 7=Sunday (matches ISODOW)
            if (!result.containsKey(dayOfWeek)) {
                result.put(dayOfWeek, current);
            }
            
            // If we've found all 7 days, we can stop
            if (result.size() == 7) {
                break;
            }
            
            current = current.minusDays(1);
        }
        
        return result;
    }

    private int toInteger(Object value) {
        if (value == null) return 0;
        return ((Number) value).intValue();
    }

    private Double toNullableDouble(Object value) {
        return value == null ? 0.0 : ((Number) value).doubleValue();
    }

    private Long toLong(Object value) {
        if (value == null) {
            return null;
        }
        if (value instanceof Number number) {
            return number.longValue();
        }
        return Long.valueOf(String.valueOf(value));
    }

    private Site requireAccessibleSite(Long siteId, Long companyId) {
        if (siteId == null) {
            return null;
        }

        return TenantSecurityUtil.isGlobalSuperAdmin()
                ? siteRepository.findByIdAndIsDeletedFalse(siteId)
                .orElseThrow(() -> new CustomException(HttpStatus.FORBIDDEN, "Access denied to site"))
                : siteRepository.findByIdAndCompanyIdAndIsDeletedFalse(siteId, companyId)
                .orElseThrow(() -> new CustomException(HttpStatus.FORBIDDEN, "Access denied to site"));
    }

    @Override
    public List<SiteAlertsSummaryResponse> getSitesAlertsSummary() {
        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        List<Site> sites;
        List<ChargerAlertSummary> rawSummaries;
        if (companyId != null) {
            sites = siteRepository.findAllByCompanyIdAndIsDeletedFalse(companyId);
            rawSummaries = chargerAlertSummaryRepository.findByCompanyId(companyId);
        } else {
            sites = siteRepository.findAllByIsDeletedFalse();
            rawSummaries = chargerAlertSummaryRepository.findAll();
        }

        Map<Long, List<ChargerAlertSummary>> summaryBySite = rawSummaries.stream()
                .filter(summary -> summary != null && summary.getSiteId() != null)
                .collect(Collectors.groupingBy(ChargerAlertSummary::getSiteId));

        List<SiteAlertsSummaryResponse> results = new ArrayList<>();
        for (Site site : sites) {
            List<ChargerAlertSummary> summariesForSite = summaryBySite.getOrDefault(site.getId(), List.of());
            long critical = 0;
            long warning = 0;
            long resolved = 0;
            long active = 0;
            for (ChargerAlertSummary s : summariesForSite) {
                if (s == null) continue;
                critical += requireNonNullElse(s.getCriticalCount(), 0L);
                warning += requireNonNullElse(s.getWarningCount(), 0L);
                resolved += requireNonNullElse(s.getResolvedCount(), 0L);
                active += requireNonNullElse(s.getActiveCount(), 0L);
            }
            results.add(SiteAlertsSummaryResponse.builder()
                    .siteId(site.getId())
                    .siteName(site.getSiteName())
                    .criticalCount(critical)
                    .warningCount(warning)
                    .resolvedCount(resolved)
                    .activeCount(active)
                    .build());
        }
        return results;
    }
}
