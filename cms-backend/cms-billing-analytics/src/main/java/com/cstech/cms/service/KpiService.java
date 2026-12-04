package com.cstech.cms.service;

import com.cstech.cms.dto.dashboard.EnergyKpiHourlyResponse;
import com.cstech.cms.dto.dashboard.EnergyKpiResponse;
import com.cstech.cms.entity.EnergyKpi;
import com.cstech.cms.entity.Site;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.exception.ResourceNotFoundException;
import com.cstech.cms.repository.EnergyKpiRepository;
import com.cstech.cms.repository.SiteRepository;
import com.cstech.cms.repository.TransactionRepository;
import com.cstech.cms.utility.TenantSecurityUtil;
import com.fasterxml.jackson.databind.JsonNode;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.time.DateTimeException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor
public class KpiService {

    private final EnergyKpiRepository kpiRepository;
    private final TransactionRepository transactionRepository;
    private final SiteRepository siteRepository;
    private final RestTemplate restTemplate;

    @Value("${core.service.url:http://localhost:8087}")
    private String coreServiceUrl;

    private static final ZoneId DEFAULT_KPI_ZONE = ZoneId.of("UTC");
    private static final DateTimeFormatter OFFSET_TIMESTAMP_FORMATTER = DateTimeFormatter.ISO_OFFSET_DATE_TIME;

    private String getCompanyTimezone(Long companyId) {
        try {
            String url = coreServiceUrl + "/api/companies/" + companyId;
            HttpHeaders headers = new HttpHeaders();
            String authHeader = getAuthorizationHeader();
            if (authHeader != null) {
                headers.set("Authorization", authHeader);
            }
            HttpEntity<Void> entity = new HttpEntity<>(headers);
            ResponseEntity<JsonNode> response = restTemplate.exchange(url, HttpMethod.GET, entity, JsonNode.class);
            if (response.getBody() != null && response.getBody().has("data")) {
                JsonNode data = response.getBody().get("data");
                if (data.has("timezone") && !data.get("timezone").isNull()) {
                    return data.get("timezone").asText();
                }
            }
        } catch (Exception e) {
            log.error("Failed to fetch company timezone from cms-core for companyId: {}", companyId, e);
        }
        return null;
    }

    private String getAuthorizationHeader() {
        try {
            ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attrs != null) {
                return attrs.getRequest().getHeader("Authorization");
            }
        } catch (Exception e) {
            log.warn("Failed to get Authorization header from RequestContextHolder", e);
        }
        return null;
    }

    @Transactional
    public void updateEnergyKpi(LocalDateTime endTimeUtc, String chargerId, Double energyKwh, Long companyId, Long siteId) {
        if (endTimeUtc == null) {
            return;
        }

        ZoneId zone = resolveZone(null, siteId, companyId);
        LocalDate localKpiDate = endTimeUtc.atOffset(ZoneOffset.UTC)
                .toInstant()
                .atZone(zone)
                .toLocalDate();
        updateEnergyKpi(localKpiDate, chargerId, energyKwh, companyId, siteId);
    }

    @Transactional
    public void updateEnergyKpi(LocalDate date, String chargerId, Double energyKwh, Long companyId, Long siteId) {
        if (energyKwh == null || energyKwh <= 0) {
            return;
        }

        EnergyKpi kpi;
        if (siteId == null) {
            kpi = kpiRepository.findByKpiDateAndChargerIdAndCompanyId(date, chargerId, companyId)
                    .orElseGet(() -> createKpi(date, chargerId, companyId, null));
        } else {
            kpi = kpiRepository.findByKpiDateAndChargerIdAndCompanyIdAndSiteId(date, chargerId, companyId, siteId)
                    .orElseGet(() -> createKpi(date, chargerId, companyId, siteId));
        }

        kpi.setEnergyConsumedKwh(kpi.getEnergyConsumedKwh() + energyKwh);
        kpiRepository.save(kpi);
    }

    private EnergyKpi createKpi(LocalDate date, String chargerId, Long companyId, Long siteId) {
        EnergyKpi newKpi = new EnergyKpi();
        newKpi.setKpiDate(date);
        newKpi.setChargerId(chargerId);
        newKpi.setCompanyId(companyId);
        newKpi.setSiteId(siteId);
        newKpi.setEnergyConsumedKwh(0.0);
        return newKpi;
    }

    public List<?> getEnergyConsumptionKpi(int days, String timezone) {
        validateDays(days);
        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        ZoneId zone = resolveZone(timezone, null, companyId);
        LocalDate today = LocalDate.now(zone);

        if (days == 0) {
            return getHourlyEnergyKpi(today, zone, companyId);
        }
        LocalDate startDate = today.minusDays(days - 1);
        List<EnergyKpiResponse> results = getDailyEnergyFromTransactions(startDate, days, zone, companyId, null);
        return fillMissingDays(days, startDate, results);
    }

    public List<?> getEnergyConsumptionKpi(LocalDate startDate, LocalDate endDate, String timezone) {
        boolean hasStart = startDate != null;
        boolean hasEnd = endDate != null;
        if (hasStart != hasEnd) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "startDate and endDate must be provided together");
        }
        if (!hasStart) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "startDate and endDate must be provided");
        }
        if (startDate.isAfter(endDate)) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "startDate must be before or equal to endDate");
        }

        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        ZoneId zone = resolveZone(timezone, null, companyId);
        long days = ChronoUnit.DAYS.between(startDate, endDate) + 1;
        if (days > Integer.MAX_VALUE) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "date range is too large");
        }

        List<EnergyKpiResponse> results = getDailyEnergyFromTransactions(startDate, (int) days, zone, companyId, null);
        return fillMissingDays((int) days, startDate, results);
    }

    public List<?> getEnergyConsumptionKpiBySite(Long siteId, int days, String timezone) {
        validateDays(days);
        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        ZoneId zone = resolveZone(timezone, siteId, companyId);
        LocalDate today = LocalDate.now(zone);

        if (days == 0) {
            return getHourlyEnergyKpiBySite(siteId, today, zone, companyId);
        }
        LocalDate startDate = today.minusDays(days - 1);
        List<EnergyKpiResponse> results = getDailyEnergyFromTransactions(startDate, days, zone, companyId, siteId);
        return fillMissingDays(days, startDate, results);
    }

    public List<?> getEnergyConsumptionKpiBySite(Long siteId, LocalDate startDate, LocalDate endDate, String timezone) {
        boolean hasStart = startDate != null;
        boolean hasEnd = endDate != null;
        if (hasStart != hasEnd) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "startDate and endDate must be provided together");
        }
        if (!hasStart) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "startDate and endDate must be provided");
        }
        if (startDate.isAfter(endDate)) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "startDate must be before or equal to endDate");
        }

        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        ZoneId zone = resolveZone(timezone, siteId, companyId);
        long days = ChronoUnit.DAYS.between(startDate, endDate) + 1;
        if (days > Integer.MAX_VALUE) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "date range is too large");
        }

        List<EnergyKpiResponse> results = getDailyEnergyFromTransactions(startDate, (int) days, zone, companyId, siteId);
        return fillMissingDays((int) days, startDate, results);
    }

    public List<?> getEnergyForecast(int days, String timezone) {
        validateDays(days);
        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        ZoneId zone = resolveZone(timezone, null, companyId);
        
        if (days == 0) {
            return calculateHourlyForecast(zone, companyId, null);
        }
        return calculateForecast(days, zone, companyId, null);
    }

    public List<?> getEnergyForecast(LocalDate startDate, LocalDate endDate, String timezone) {
        boolean hasStart = startDate != null;
        boolean hasEnd = endDate != null;
        if (hasStart != hasEnd) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "startDate and endDate must be provided together");
        }
        if (!hasStart) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "startDate and endDate must be provided");
        }
        if (startDate.isAfter(endDate)) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "startDate must be before or equal to endDate");
        }

        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        ZoneId zone = resolveZone(timezone, null, companyId);
        long days = ChronoUnit.DAYS.between(startDate, endDate) + 1;
        if (days > Integer.MAX_VALUE) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "date range is too large");
        }

        return calculateForecastForDateRange((int) days, startDate, zone, companyId, null);
    }

    public List<?> getEnergyForecastBySite(Long siteId, int days, String timezone) {
        validateDays(days);
        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        ZoneId zone = resolveZone(timezone, siteId, companyId);

        if (days == 0) {
            return calculateHourlyForecast(zone, companyId, siteId);
        }
        return calculateForecast(days, zone, companyId, siteId);
    }

    public List<?> getEnergyForecastBySite(Long siteId, LocalDate startDate, LocalDate endDate, String timezone) {
        boolean hasStart = startDate != null;
        boolean hasEnd = endDate != null;
        if (hasStart != hasEnd) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "startDate and endDate must be provided together");
        }
        if (!hasStart) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "startDate and endDate must be provided");
        }
        if (startDate.isAfter(endDate)) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "startDate must be before or equal to endDate");
        }

        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        ZoneId zone = resolveZone(timezone, siteId, companyId);
        long days = ChronoUnit.DAYS.between(startDate, endDate) + 1;
        if (days > Integer.MAX_VALUE) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "date range is too large");
        }

        return calculateForecastForDateRange((int) days, startDate, zone, companyId, siteId);
    }

    private List<EnergyKpiHourlyResponse> calculateHourlyForecast(ZoneId zone, Long companyId, Long siteId) {
        LocalDate today = LocalDate.now(zone);
        int historyWeeks = 4;
        Map<Integer, List<Double>> hourlyValues = new HashMap<>();
        
        for (int i = 1; i <= historyWeeks; i++) {
            LocalDate historicalDate = today.minusWeeks(i);
            List<EnergyKpiHourlyResponse> history = getHourlyEnergyFromTransactions(historicalDate, zone, companyId, siteId);
            
            for (EnergyKpiHourlyResponse record : history) {
                try {
                    LocalDateTime dt = LocalDateTime.parse(record.getTimestamp(), OFFSET_TIMESTAMP_FORMATTER);
                    int hour = dt.getHour();
                    hourlyValues.computeIfAbsent(hour, k -> new ArrayList<>()).add(record.getEnergyValue());
                } catch (Exception e) {
                    log.warn("Failed to parse timestamp for hourly forecast: {}", record.getTimestamp());
                }
            }
        }

        List<EnergyKpiHourlyResponse> forecast = new ArrayList<>();
        Instant startOfToday = today.atStartOfDay(zone).toInstant();

        for (int hour = 0; hour <= 24; hour++) {
            List<Double> values = hourlyValues.getOrDefault(hour % 24, Collections.emptyList());
            double avg = values.stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
            
            Instant labelTime = startOfToday.plus(hour, ChronoUnit.HOURS);
            forecast.add(new EnergyKpiHourlyResponse(
                formatOffsetTimestamp(labelTime, zone),
                Math.round(avg * 100.0) / 100.0
            ));
        }

        return forecast;
    }

    private List<EnergyKpiResponse> calculateForecast(int days, ZoneId zone, Long companyId, Long siteId) {
        LocalDate today = LocalDate.now(zone);
        int historyDays = 28; // 4 full weeks
        LocalDate historyStartDate = today.minusDays(historyDays);

        List<EnergyKpiResponse> rawHistory = getDailyEnergyFromTransactions(historyStartDate, historyDays, zone, companyId, siteId);
        List<EnergyKpiResponse> history = fillMissingDays(historyDays, historyStartDate, rawHistory);

        Map<java.time.DayOfWeek, List<Double>> dowValues = new java.util.EnumMap<>(java.time.DayOfWeek.class);
        for (EnergyKpiResponse record : history) {
            dowValues.computeIfAbsent(record.getDate().getDayOfWeek(), k -> new ArrayList<>())
                    .add(record.getEnergyValue());
        }

        Map<java.time.DayOfWeek, Double> dowAverages = new java.util.EnumMap<>(java.time.DayOfWeek.class);
        dowValues.forEach((dow, values) -> {
            double avg = values.stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
            dowAverages.put(dow, avg);
        });

        double overallAvg = history.stream().mapToDouble(EnergyKpiResponse::getEnergyValue).average().orElse(0.0);

        List<EnergyKpiResponse> forecast = new ArrayList<>();
        for (int i = 1; i <= days; i++) {
            LocalDate forecastDate = today.plusDays(i);
            Double forecastedValue = dowAverages.getOrDefault(forecastDate.getDayOfWeek(), overallAvg);
            forecast.add(new EnergyKpiResponse(forecastDate, Math.round(forecastedValue * 100.0) / 100.0));
        }

        return forecast;
    }

    private List<EnergyKpiResponse> calculateForecastForDateRange(int days, LocalDate startDate, ZoneId zone, Long companyId, Long siteId) {
        int historyDays = 28; // 4 full weeks
        LocalDate historyStartDate = startDate.minusDays(historyDays);

        List<EnergyKpiResponse> rawHistory = getDailyEnergyFromTransactions(historyStartDate, historyDays, zone, companyId, siteId);
        List<EnergyKpiResponse> history = fillMissingDays(historyDays, historyStartDate, rawHistory);

        Map<java.time.DayOfWeek, List<Double>> dowValues = new java.util.EnumMap<>(java.time.DayOfWeek.class);
        for (EnergyKpiResponse record : history) {
            dowValues.computeIfAbsent(record.getDate().getDayOfWeek(), k -> new ArrayList<>())
                    .add(record.getEnergyValue());
        }

        Map<java.time.DayOfWeek, Double> dowAverages = new java.util.EnumMap<>(java.time.DayOfWeek.class);
        dowValues.forEach((dow, values) -> {
            double avg = values.stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
            dowAverages.put(dow, avg);
        });

        double overallAvg = history.stream().mapToDouble(EnergyKpiResponse::getEnergyValue).average().orElse(0.0);

        List<EnergyKpiResponse> forecast = new ArrayList<>();
        for (int i = 0; i < days; i++) {
            LocalDate forecastDate = startDate.plusDays(i);
            Double forecastedValue = dowAverages.getOrDefault(forecastDate.getDayOfWeek(), overallAvg);
            forecast.add(new EnergyKpiResponse(forecastDate, Math.round(forecastedValue * 100.0) / 100.0));
        }

        return forecast;
    }

    private List<EnergyKpiResponse> getDailyEnergyFromTransactions(
            LocalDate startDate,
            int days,
            ZoneId zone,
            Long companyId,
            Long siteId
    ) {
        Instant startInstant = startDate.atStartOfDay(zone).toInstant();
        Instant endInstant = startDate.plusDays(days).atStartOfDay(zone).toInstant();
        LocalDateTime startUtc = LocalDateTime.ofInstant(startInstant, ZoneOffset.UTC);
        LocalDateTime endUtc = LocalDateTime.ofInstant(endInstant, ZoneOffset.UTC);

        List<Object[]> rows;
        String zoneId = zone.getId();
        if (companyId != null && siteId != null) {
            rows = transactionRepository.aggregateDailyEnergyByCompanyIdAndSiteId(
                    companyId,
                    siteId,
                    startUtc,
                    endUtc,
                    zoneId
            );
        } else if (companyId != null) {
            rows = transactionRepository.aggregateDailyEnergyByCompanyId(
                    companyId,
                    startUtc,
                    endUtc,
                    zoneId
            );
        } else if (siteId != null) {
            rows = transactionRepository.aggregateDailyEnergyBySiteId(
                    siteId,
                    startUtc,
                    endUtc,
                    zoneId
            );
        } else {
            rows = transactionRepository.aggregateDailyEnergy(
                    startUtc,
                    endUtc,
                    zoneId
            );
        }

        return rows.stream()
                .map(row -> new EnergyKpiResponse(toLocalDate(row[0]), toDouble(row[1])))
                .toList();
    }

    private List<EnergyKpiHourlyResponse> getHourlyEnergyFromTransactions(
            LocalDate date,
            ZoneId zone,
            Long companyId,
            Long siteId
    ) {
        Instant startInstant = date.atStartOfDay(zone).toInstant();
        Instant endInstant = date.plusDays(1).atStartOfDay(zone).toInstant();
        LocalDateTime startUtc = LocalDateTime.ofInstant(startInstant, ZoneOffset.UTC);
        LocalDateTime endUtc = LocalDateTime.ofInstant(endInstant, ZoneOffset.UTC);

        List<Object[]> rows = aggregateHourlyEnergy(startUtc, endUtc, zone, companyId, siteId);
        Map<Instant, Double> bucketTotals = new LinkedHashMap<>();
        for (int hour = 1; hour <= 24; hour++) {
            bucketTotals.put(startInstant.plus(hour, ChronoUnit.HOURS), 0.0);
        }

        for (Object[] row : rows) {
            LocalDateTime localLabel = LocalDateTime.parse(String.valueOf(row[0]));
            Instant label = localLabel.atZone(zone).toInstant();
            if (bucketTotals.containsKey(label)) {
                bucketTotals.merge(label, toDouble(row[1]), Double::sum);
            }
        }

        List<EnergyKpiHourlyResponse> fullResults = new ArrayList<>();
        fullResults.add(new EnergyKpiHourlyResponse(formatOffsetTimestamp(startInstant, zone), 0.0));
        bucketTotals.forEach((label, energy) ->
                fullResults.add(new EnergyKpiHourlyResponse(formatOffsetTimestamp(label, zone), energy))
        );
        return fullResults;
    }

    private List<Object[]> aggregateHourlyEnergy(
            LocalDateTime startUtc,
            LocalDateTime endUtc,
            ZoneId zone,
            Long companyId,
            Long siteId
    ) {
        String zoneId = zone.getId();
        if (companyId != null && siteId != null) {
            return transactionRepository.aggregateHourlyEnergyByCompanyIdAndSiteId(
                    companyId,
                    siteId,
                    startUtc,
                    endUtc,
                    zoneId
            );
        }
        if (companyId != null) {
            return transactionRepository.aggregateHourlyEnergyByCompanyId(
                    companyId,
                    startUtc,
                    endUtc,
                    zoneId
            );
        }
        if (siteId != null) {
            return transactionRepository.aggregateHourlyEnergyBySiteId(
                    siteId,
                    startUtc,
                    endUtc,
                    zoneId
            );
        }
        return transactionRepository.aggregateHourlyEnergy(
                startUtc,
                endUtc,
                zoneId
        );
    }

    public List<EnergyKpiHourlyResponse> getHourlyEnergyKpi(LocalDate date, ZoneId zone, Long companyId) {
        return getHourlyEnergyFromTransactions(date, zone, companyId, null);
    }

    public List<EnergyKpiHourlyResponse> getHourlyEnergyKpiBySite(Long siteId, LocalDate date, ZoneId zone, Long companyId) {
        if (!siteRepository.existsById(siteId)) {
            throw new CustomException( HttpStatus.NOT_FOUND, "Site not found with id: " + siteId);
        }

        return getHourlyEnergyFromTransactions(date, zone, companyId, siteId);
    }

    private List<EnergyKpiResponse> fillMissingDays(int days, LocalDate startDate, List<EnergyKpiResponse> results) {
        Map<LocalDate, Double> dataMap = results.stream()
                .collect(Collectors.toMap(EnergyKpiResponse::getDate, EnergyKpiResponse::getEnergyValue));

        List<EnergyKpiResponse> fullResults = new ArrayList<>();
        for (int i = 0; i < days; i++) {
            LocalDate date = startDate.plusDays(i);
            fullResults.add(new EnergyKpiResponse(date, dataMap.getOrDefault(date, 0.0)));
        }

        return fullResults;
    }

    private void validateDays(int days) {
        if (days < 0) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "days must be 0 or a positive number");
        }
    }

    private ZoneId resolveZone(String requestedTimezone, Long siteId, Long companyId) {
        if (requestedTimezone != null && !requestedTimezone.isBlank()) {
            return parseZone(requestedTimezone);
        }

        if (siteId != null) {
            return siteRepository.findTimezoneById(siteId)
                    .filter(timezone -> timezone != null && !timezone.isBlank())
                    .map(this::parseZone)
                    .orElse(DEFAULT_KPI_ZONE);
        }

        if (companyId != null) {
            String companyTimezone = getCompanyTimezone(companyId);
            if (companyTimezone != null && !companyTimezone.isBlank()) {
                return parseZone(companyTimezone);
            }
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
        if (value instanceof LocalDate localDate) {
            return localDate;
        }
        if (value instanceof java.sql.Date sqlDate) {
            return sqlDate.toLocalDate();
        }
        return LocalDate.parse(String.valueOf(value));
    }

    private Double toDouble(Object value) {
        return value == null ? 0.0 : ((Number) value).doubleValue();
    }
}
