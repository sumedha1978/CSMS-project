package com.cstech.cms.service.impl;

import com.cstech.cms.dto.analytics.HealthCardsResponse;
import com.cstech.cms.dto.analytics.HealthTrendDailyResponse;
import com.cstech.cms.dto.analytics.HealthTrendHourlyResponse;
import com.cstech.cms.dto.analytics.HealthVsRevenueDailyResponse;
import com.cstech.cms.dto.analytics.HealthVsRevenueHourlyResponse;
import com.cstech.cms.dto.analytics.HealthVsRevenueResponse;
import com.cstech.cms.dto.analytics.SiteAlertsSummaryResponse;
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

    @Override
    public HealthCardsResponse getHealthCards(Long siteId, Integer days) {
        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        Instant startInstant = calculateStartInstant(days);
        LocalDateTime startLdt = LocalDateTime.ofInstant(startInstant, ZoneOffset.UTC);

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

        Double avgUptime = snapshotRepository.getAverageUptimeFiltered(companyId, siteId, startInstant);
        BigDecimal revenue = transactionRepository.getTotalRevenueFiltered(companyId, siteId, startLdt);
        Double energy = transactionRepository.getTotalEnergyFiltered(companyId, siteId, startLdt);

        return HealthCardsResponse.builder()
                .totalSites(totalSites)
                .healthySites(healthy)
                .warningSites(warning)
                .criticalSites(critical)
                .averageUptime(round(avgUptime != null ? avgUptime : 0.0))
                .totalRevenue(revenue != null ? revenue : BigDecimal.ZERO)
                .totalEnergyConsumption(round(energy != null ? energy : 0.0))
                .build();
    }

    @Override
    public List<?> getHealthTrend(Long siteId, Integer days, String timezone) {
        if (days == null || days < 0) days = 30;
        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        ZoneId zone = resolveZone(timezone, siteId, companyId);
        LocalDate today = LocalDate.now(zone);

        if (days == 0) {
            Instant startUtc = today.atStartOfDay(zone).toInstant();
            return getHourlyHealthTrend(companyId, siteId, zone, startUtc);
        } else {
            LocalDate startDate = today.minusDays(days - 1);
            Instant startUtc = startDate.atStartOfDay(zone).toInstant();
            return getDailyHealthTrend(companyId, siteId, zone, startUtc, days, startDate);
        }
    }

    private List<HealthTrendHourlyResponse> getHourlyHealthTrend(Long companyId, Long siteId, ZoneId zone, Instant startUtc) {
        List<Object[]> rows = snapshotRepository.aggregateHourlyHealth(companyId, siteId, startUtc);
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

    private List<HealthTrendDailyResponse> getDailyHealthTrend(Long companyId, Long siteId, ZoneId zone, Instant startUtc, int days, LocalDate startDate) {
        List<Object[]> rows = snapshotRepository.aggregateDailyHealth(companyId, siteId, startUtc, zone.getId());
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
    public PageResponse<TopIssueResponse> getTopIssues(Long siteId, Integer days, String search, Integer page, Integer size) {
        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        Instant startInstant = calculateStartInstant(days);
        LocalDateTime startLdt = LocalDateTime.ofInstant(startInstant, ZoneOffset.UTC);

        String searchCriteria = (search != null && !search.isBlank()) ? "%" + search.toLowerCase() + "%" : null;
        
        Pageable pageable = PageRequest.of(page != null ? page : 0, size != null ? size : 10);
        Page<TopIssueResponse> issuePage = alertRepository.findTopIssues(companyId, siteId, startLdt, searchCriteria, pageable);
        
        return CommonPageUtil.toPageResponse(issuePage, item -> item);
    }

    @Override
    public List<?> getHealthVsRevenue(Long siteId, Integer days) {
        if (days == null || days < 0) days = 30;
        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        ZoneId zone = resolveZone(null, siteId, companyId);
        LocalDate today = LocalDate.now(zone);

        if (days == 0) {
            Instant startUtc = today.atStartOfDay(zone).toInstant();
            return getHourlyHealthVsRevenue(companyId, siteId, zone, startUtc);
        } else {
            LocalDate startDate = today.minusDays(days - 1);
            Instant startUtc = startDate.atStartOfDay(zone).toInstant();
            return getDailyHealthVsRevenue(companyId, siteId, zone, startUtc, days, startDate);
        }
    }

    private List<HealthVsRevenueHourlyResponse> getHourlyHealthVsRevenue(Long companyId, Long siteId, ZoneId zone, Instant startUtc) {
        // Health Map
        List<Object[]> healthRows = snapshotRepository.aggregateHourlyHealth(companyId, siteId, startUtc);
        Map<Instant, Double> healthMap = healthRows.stream()
                .collect(Collectors.toMap(row -> toInstant(row[0]), row -> toDouble(row[1])));

        // Revenue Map
        LocalDateTime startLdt = LocalDateTime.ofInstant(startUtc, ZoneOffset.UTC);
        LocalDateTime endLdt = LocalDateTime.now(ZoneOffset.UTC);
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

    private List<HealthVsRevenueDailyResponse> getDailyHealthVsRevenue(Long companyId, Long siteId, ZoneId zone, Instant startUtc, int days, LocalDate startDate) {
        // Health Map
        List<Object[]> healthRows = snapshotRepository.aggregateDailyHealth(companyId, siteId, startUtc, zone.getId());
        Map<LocalDate, Double> healthMap = healthRows.stream()
                .collect(Collectors.toMap(row -> toLocalDate(row[0]), row -> toDouble(row[1])));

        // Revenue Map
        LocalDateTime startLdt = LocalDateTime.ofInstant(startUtc, ZoneOffset.UTC);
        LocalDateTime endLdt = LocalDateTime.now(ZoneOffset.UTC);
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
            return siteRepository.findById(siteId).map(List::of).orElse(List.of());
        }
        if (companyId != null) {
            return siteRepository.findAllByCompanyIdAndIsDeletedFalse(companyId);
        }
        return siteRepository.findAllByIsDeletedFalse();
    }

    private Instant calculateStartInstant(Integer days) {
        if (days == null || days < 0) days = 30;
        if (days == 0) return Instant.now().truncatedTo(ChronoUnit.DAYS);
        return Instant.now().minus(days, ChronoUnit.DAYS);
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
