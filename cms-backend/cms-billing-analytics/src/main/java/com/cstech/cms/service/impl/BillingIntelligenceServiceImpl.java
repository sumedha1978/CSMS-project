package com.cstech.cms.service.impl;

import com.cstech.cms.dto.billing.HierarchyDetailItemResponse;
import com.cstech.cms.dto.billing.HierarchyFilterRequest;
import com.cstech.cms.dto.billing.HierarchyTreeNodeResponse;
import com.cstech.cms.dto.billing.PerformanceResponse;
import com.cstech.cms.dto.billing.RevenueFilterRequest;
import com.cstech.cms.dto.billing.RevenueIntelligenceSummaryResponse;
import com.cstech.cms.dto.billing.SiteRevenueShareResponse;
import com.cstech.cms.entity.Charger;
import com.cstech.cms.entity.ConnectorStatus;
import com.cstech.cms.entity.Site;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.repository.ChargerRepository;
import com.cstech.cms.repository.ConnectorStatusRepository;
import com.cstech.cms.repository.SiteRepository;
import com.cstech.cms.repository.TransactionRepository;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.service.BillingIntelligenceService;
import com.cstech.cms.service.SiteAccessService;
import com.cstech.cms.utility.TenantSecurityUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor
public class BillingIntelligenceServiceImpl implements BillingIntelligenceService {

    private final TransactionRepository transactionRepository;
    private final SiteRepository siteRepository;
    private final ChargerRepository chargerRepository;
    private final ConnectorStatusRepository connectorStatusRepository;
    private final SiteAccessService siteAccessService;

    private static final ZoneId DEFAULT_ZONE = ZoneId.of("UTC");
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd MMM yyyy");

    @Override
    public RevenueIntelligenceSummaryResponse getRevenueIntelligenceSummary(RevenueFilterRequest request) {
        if (request == null) {
            request = new RevenueFilterRequest();
        }
        return getRevenueIntelligenceSummary(
                request.getSiteId(),
                request.getDays() != null ? request.getDays() : 30,
                request.getStartDate(),
                request.getEndDate(),
                request.getTimezone(),
                request.getPage() != null ? request.getPage() : 0,
                request.getSize() != null ? request.getSize() : 10
        );
    }

    @Override
    public PageResponse<SiteRevenueShareResponse> getSiteWiseRevenueShare(RevenueFilterRequest request) {
        if (request == null) {
            request = new RevenueFilterRequest();
        }
        return getSiteWiseRevenueShare(
                request.getSiteId(),
                request.getDays() != null ? request.getDays() : 30,
                request.getStartDate(),
                request.getEndDate(),
                request.getTimezone(),
                request.getPage() != null ? request.getPage() : 0,
                request.getSize() != null ? request.getSize() : 10
        );
    }

    @Override
    public RevenueIntelligenceSummaryResponse getRevenueIntelligenceSummary(
            Long siteId,
            Integer days,
            LocalDate startDate,
            LocalDate endDate,
            String timezone,
            Integer page,
            Integer size) {

        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        if (siteId != null) {
            siteAccessService.validateAndSetCurrentSite(siteId);
        }

        ZoneId zone = parseZoneId(timezone);
        DateRange range = resolveDateRange(days, startDate, endDate, zone);

        LocalDateTime startLdt = LocalDateTime.ofInstant(range.startUtc(), ZoneOffset.UTC);
        LocalDateTime endLdt = LocalDateTime.ofInstant(range.endUtc(), ZoneOffset.UTC);

        long periodDays = range.days();
        LocalDateTime prevStartLdt = startLdt.minusDays(periodDays);
        LocalDateTime prevEndLdt = startLdt;

        // Current Period Data
        BigDecimal curRevenue = defaultZero(transactionRepository.getTotalRevenueFiltered(companyId, siteId, startLdt, endLdt));
        Double curEnergyKwh = defaultZero(transactionRepository.getTotalEnergyFiltered(companyId, siteId, startLdt, endLdt));
        long curSessions = transactionRepository.countTransactionsFiltered(companyId, siteId, startLdt, endLdt);
        BigDecimal curAvgRevenue = curSessions > 0
                ? curRevenue.divide(BigDecimal.valueOf(curSessions), 2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        // Previous Period Data
        BigDecimal prevRevenue = defaultZero(transactionRepository.getTotalRevenueFiltered(companyId, siteId, prevStartLdt, prevEndLdt));
        Double prevEnergyKwh = defaultZero(transactionRepository.getTotalEnergyFiltered(companyId, siteId, prevStartLdt, prevEndLdt));
        long prevSessions = transactionRepository.countTransactionsFiltered(companyId, siteId, prevStartLdt, prevEndLdt);
        BigDecimal prevAvgRevenue = prevSessions > 0
                ? prevRevenue.divide(BigDecimal.valueOf(prevSessions), 2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        // Growth Percentage Calculations
        double revenueGrowth = calculateBigDecimalChange(curRevenue, prevRevenue);
        double energyGrowth = calculateDoubleChange(curEnergyKwh, prevEnergyKwh);
        double sessionsGrowth = calculateLongChange(curSessions, prevSessions);
        double avgRevenueGrowth = calculateBigDecimalChange(curAvgRevenue, prevAvgRevenue);

        String comparisonPeriodLabel = String.format("vs %s - %s",
                prevStartLdt.format(DATE_FORMATTER),
                prevEndLdt.minusDays(1).format(DATE_FORMATTER));

        // Revenue Summary Counts
        long totalSites = siteRepository.countSitesFiltered(companyId, siteId);
        long totalChargers = chargerRepository.countChargersFiltered(companyId, siteId);
        long totalConnectors = connectorStatusRepository.countConnectorsFiltered(companyId, siteId);

        // Performance Summary (Top & Lowest Performer)
        List<Object[]> siteMetrics = transactionRepository.aggregateSiteMetrics(companyId, siteId, startLdt, endLdt);
        List<Object[]> prevSiteMetrics = transactionRepository.aggregateSiteMetrics(companyId, siteId, prevStartLdt, prevEndLdt);

        Map<Long, BigDecimal> prevSiteRevenueMap = prevSiteMetrics.stream().collect(Collectors.toMap(
                row -> (Long) row[0],
                row -> defaultZero((BigDecimal) row[1]),
                (v1, v2) -> v1
        ));

        List<Site> allSites = siteId != null
                ? siteRepository.findByIdAndIsDeletedFalse(siteId).map(List::of).orElse(List.of())
                : (companyId != null ? siteRepository.findAllByCompanyIdAndIsDeletedFalse(companyId) : siteRepository.findAllByIsDeletedFalse());

        Map<Long, String> siteNameMap = allSites.stream().collect(Collectors.toMap(Site::getId, Site::getSiteName));

        List<PerformanceResponse> performers = new ArrayList<>();
        for (Object[] row : siteMetrics) {
            Long sId = (Long) row[0];
            BigDecimal revenue = defaultZero((BigDecimal) row[1]);
            BigDecimal prevRev = prevSiteRevenueMap.getOrDefault(sId, BigDecimal.ZERO);
            double growth = calculateBigDecimalChange(revenue, prevRev);
            String name = siteNameMap.getOrDefault(sId, "Site #" + sId);

            performers.add(PerformanceResponse.builder()
                    .siteId(sId)
                    .siteName(name)
                    .revenue(revenue.setScale(2, RoundingMode.HALF_UP))
                    .growthPercentage(round(growth))
                    .build());
        }

        PerformanceResponse topPerformer = null;
        PerformanceResponse lowestPerformer = null;

        if (!performers.isEmpty()) {
            performers.sort(Comparator.comparing(PerformanceResponse::getRevenue).reversed());
            topPerformer = performers.get(0);
            lowestPerformer = performers.get(performers.size() - 1);
        }

        return RevenueIntelligenceSummaryResponse.builder()
                .totalRevenue(curRevenue.setScale(2, RoundingMode.HALF_UP))
                .revenueGrowth(round(revenueGrowth))
                .totalEnergyKwh(round(curEnergyKwh))
                .totalEnergyMwh(round(curEnergyKwh / 1000.0))
                .energyGrowth(round(energyGrowth))
                .totalSessions(curSessions)
                .sessionsGrowth(round(sessionsGrowth))
                .avgRevenuePerSession(curAvgRevenue.setScale(2, RoundingMode.HALF_UP))
                .avgRevenueGrowth(round(avgRevenueGrowth))
                .totalSites(totalSites)
                .totalChargers(totalChargers)
                .totalConnectors(totalConnectors)
                .summaryTotalSessions(curSessions)
                .topPerformer(topPerformer)
                .lowestPerformer(lowestPerformer)
                .build();
    }

    @Override
    public PageResponse<SiteRevenueShareResponse> getSiteWiseRevenueShare(
            Long siteId,
            Integer days,
            LocalDate startDate,
            LocalDate endDate,
            String timezone,
            Integer page,
            Integer size) {

        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        if (siteId != null) {
            siteAccessService.validateAndSetCurrentSite(siteId);
        }

        ZoneId zone = parseZoneId(timezone);
        DateRange range = resolveDateRange(days, startDate, endDate, zone);

        LocalDateTime startLdt = LocalDateTime.ofInstant(range.startUtc(), ZoneOffset.UTC);
        LocalDateTime endLdt = LocalDateTime.ofInstant(range.endUtc(), ZoneOffset.UTC);

        List<Site> sites = siteId != null
                ? siteRepository.findByIdAndIsDeletedFalse(siteId).map(List::of).orElse(List.of())
                : (companyId != null ? siteRepository.findAllByCompanyIdAndIsDeletedFalse(companyId) : siteRepository.findAllByIsDeletedFalse());

        List<Object[]> siteMetrics = transactionRepository.aggregateSiteMetrics(companyId, siteId, startLdt, endLdt);

        Map<Long, Object[]> metricsMap = new HashMap<>();
        BigDecimal totalRevenueAcrossSites = BigDecimal.ZERO;

        for (Object[] row : siteMetrics) {
            Long sId = (Long) row[0];
            metricsMap.put(sId, row);
            BigDecimal rev = defaultZero((BigDecimal) row[1]);
            totalRevenueAcrossSites = totalRevenueAcrossSites.add(rev);
        }

        List<SiteRevenueShareResponse> list = new ArrayList<>();
        for (Site site : sites) {
            Object[] row = metricsMap.get(site.getId());
            BigDecimal revenue = row != null ? defaultZero((BigDecimal) row[1]) : BigDecimal.ZERO;
            Double energyKwh = row != null ? defaultZero((Double) row[2]) : 0.0;
            Long sessions = row != null ? (Long) row[3] : 0L;

            double sharePercentage = totalRevenueAcrossSites.compareTo(BigDecimal.ZERO) > 0
                    ? revenue.multiply(BigDecimal.valueOf(100)).divide(totalRevenueAcrossSites, 2, RoundingMode.HALF_UP).doubleValue()
                    : 0.0;

            BigDecimal avgRevenue = sessions > 0
                    ? revenue.divide(BigDecimal.valueOf(sessions), 2, RoundingMode.HALF_UP)
                    : BigDecimal.ZERO;

            long chargersCount = chargerRepository.countBySiteId(site.getId());
            long connectorsCount = connectorStatusRepository.countConnectorsFiltered(companyId, site.getId());

            list.add(SiteRevenueShareResponse.builder()
                    .siteId(site.getId())
                    .siteName(site.getSiteName())
                    .revenue(revenue.setScale(2, RoundingMode.HALF_UP))
                    .revenueSharePercentage(round(sharePercentage))
                    .energyConsumedKwh(round(energyKwh))
                    .energyConsumedMwh(round(energyKwh / 1000.0))
                    .totalSessions(sessions)
                    .avgRevenuePerSession(avgRevenue.setScale(2, RoundingMode.HALF_UP))
                    .chargersCount(chargersCount)
                    .connectorsCount(connectorsCount)
                    .build());
        }

        list.sort(Comparator.comparing(SiteRevenueShareResponse::getRevenue).reversed());

        int pageNo = page != null && page >= 0 ? page : 0;
        int pageSize = size != null && size > 0 ? size : 10;
        int totalElements = list.size();
        int totalPages = (int) Math.ceil((double) totalElements / pageSize);

        int fromIndex = Math.min(pageNo * pageSize, totalElements);
        int toIndex = Math.min(fromIndex + pageSize, totalElements);

        List<SiteRevenueShareResponse> pagedContent = fromIndex < toIndex ? list.subList(fromIndex, toIndex) : Collections.emptyList();

        return PageResponse.<SiteRevenueShareResponse>builder()
                .content(pagedContent)
                .page(pageNo)
                .size(pageSize)
                .totalElements(totalElements)
                .totalPages(totalPages)
                .hasNext(pageNo < totalPages - 1)
                .hasPrevious(pageNo > 0)
                .build();
    }

    @Override
    public List<HierarchyTreeNodeResponse> getHierarchyTree(HierarchyFilterRequest filter) {
        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        if (filter.getSiteId() != null) {
            siteAccessService.validateAndSetCurrentSite(filter.getSiteId());
        }

        List<Site> sites = getFilteredSites(companyId, filter);

        Map<Long, List<Charger>> chargersBySite = chargerRepository.findAll().stream()
                .filter(c -> c.getSiteId() != null)
                .collect(Collectors.groupingBy(Charger::getSiteId));

        Map<String, List<ConnectorStatus>> connectorsByCharger = connectorStatusRepository.findAll().stream()
                .filter(cs -> cs.getChargerId() != null)
                .collect(Collectors.groupingBy(ConnectorStatus::getChargerId));

        // Group Sites by State -> City
        Map<String, Map<String, List<Site>>> sitesByStateAndCity = new HashMap<>();
        for (Site site : sites) {
            String state = (site.getAddress() != null && site.getAddress().getState() != null && !site.getAddress().getState().isBlank())
                    ? site.getAddress().getState()
                    : "Other States";
            String city = (site.getAddress() != null && site.getAddress().getCity() != null && !site.getAddress().getCity().isBlank())
                    ? site.getAddress().getCity()
                    : "Other Cities";

            sitesByStateAndCity
                    .computeIfAbsent(state, k -> new HashMap<>())
                    .computeIfAbsent(city, k -> new ArrayList<>())
                    .add(site);
        }

        String search = filter.getSearch() != null ? filter.getSearch().trim().toLowerCase() : null;

        List<HierarchyTreeNodeResponse> stateNodes = new ArrayList<>();
        for (Map.Entry<String, Map<String, List<Site>>> stateEntry : sitesByStateAndCity.entrySet()) {
            String stateName = stateEntry.getKey();
            String stateNodeId = "state_" + stateName.replaceAll("\\s+", "_").toLowerCase();

            List<HierarchyTreeNodeResponse> cityNodes = new ArrayList<>();
            for (Map.Entry<String, List<Site>> cityEntry : stateEntry.getValue().entrySet()) {
                String cityName = cityEntry.getKey();
                String cityNodeId = "city_" + stateName.replaceAll("\\s+", "_").toLowerCase() + "_" + cityName.replaceAll("\\s+", "_").toLowerCase();

                List<HierarchyTreeNodeResponse> siteNodes = new ArrayList<>();
                for (Site site : cityEntry.getValue()) {
                    String siteNodeId = "site_" + site.getId();

                    List<Charger> siteChargers = chargersBySite.getOrDefault(site.getId(), List.of());
                    List<HierarchyTreeNodeResponse> chargerNodes = new ArrayList<>();

                    for (Charger charger : siteChargers) {
                        String chargerNodeId = "charger_" + charger.getId();

                        List<ConnectorStatus> chargerConnectors = connectorsByCharger.getOrDefault(charger.getId(), List.of());
                        List<HierarchyTreeNodeResponse> connectorNodes = new ArrayList<>();

                        for (ConnectorStatus cs : chargerConnectors) {
                            String connNodeId = "connector_" + charger.getId() + "_" + cs.getConnectorId();
                            String connName = "Connector " + cs.getConnectorId() + " (" + cs.getConnectorType() + ")";

                            if (search == null || connName.toLowerCase().contains(search) || String.valueOf(cs.getConnectorId()).contains(search)) {
                                connectorNodes.add(HierarchyTreeNodeResponse.builder()
                                        .id(connNodeId)
                                        .name(connName)
                                        .level("CONNECTOR")
//                                        .entityId(cs.getConnectorId())
                                        .parentId(chargerNodeId)
                                        .children(Collections.emptyList())
                                        .build());
                            }
                        }

                        String chargerName = "Charger - " + charger.getId();
                        if (search == null || chargerName.toLowerCase().contains(search) || charger.getId().toLowerCase().contains(search) || !connectorNodes.isEmpty()) {
                            chargerNodes.add(HierarchyTreeNodeResponse.builder()
                                    .id(chargerNodeId)
                                    .name(chargerName)
                                    .level("CHARGER")
//                                    .entityId(charger.getId())
                                    .parentId(siteNodeId)
                                    .children(connectorNodes)
                                    .build());
                        }
                    }

                    if (search == null || site.getSiteName().toLowerCase().contains(search) || !chargerNodes.isEmpty()) {
                        siteNodes.add(HierarchyTreeNodeResponse.builder()
                                .id(siteNodeId)
                                .name(site.getSiteName())
                                .level("SITE")
//                                .entityId(site.getId())
                                .parentId(cityNodeId)
                                .children(chargerNodes)
                                .build());
                    }
                }

                if (search == null || cityName.toLowerCase().contains(search) || !siteNodes.isEmpty()) {
                    cityNodes.add(HierarchyTreeNodeResponse.builder()
                            .id(cityNodeId)
                            .name(cityName)
                            .level("CITY")
//                            .entityId(cityName)
                            .parentId(stateNodeId)
                            .children(siteNodes)
                            .build());
                }
            }

            if (search == null || stateName.toLowerCase().contains(search) || !cityNodes.isEmpty()) {
                stateNodes.add(HierarchyTreeNodeResponse.builder()
                        .id(stateNodeId)
                        .name(stateName)
                        .level("STATE")
//                        .entityId(stateName)
                        .parentId(null)
                        .children(cityNodes)
                        .build());
            }
        }

        stateNodes.sort(Comparator.comparing(HierarchyTreeNodeResponse::getName));
        return stateNodes;
    }

    @Override
    public PageResponse<HierarchyDetailItemResponse> getHierarchyDetails(HierarchyFilterRequest filter) {
        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        if (filter.getSiteId() != null) {
            siteAccessService.validateAndSetCurrentSite(filter.getSiteId());
        }

        ZoneId zone = parseZoneId(filter.getTimezone());
        DateRange range = resolveDateRange(filter.getDays(), filter.getStartDate(), filter.getEndDate(), zone);

        LocalDateTime startLdt = LocalDateTime.ofInstant(range.startUtc(), ZoneOffset.UTC);
        LocalDateTime endLdt = LocalDateTime.ofInstant(range.endUtc(), ZoneOffset.UTC);

        long periodDays = range.days();
        LocalDateTime prevStartLdt = startLdt.minusDays(periodDays);
        LocalDateTime prevEndLdt = startLdt;

        // Query Aggregations
        List<Object[]> siteMetrics = transactionRepository.aggregateSiteMetrics(companyId, filter.getSiteId(), startLdt, endLdt);
        List<Object[]> prevSiteMetrics = transactionRepository.aggregateSiteMetrics(companyId, filter.getSiteId(), prevStartLdt, prevEndLdt);

        List<Object[]> chargerMetrics = transactionRepository.aggregateChargerMetrics(companyId, filter.getSiteId(), startLdt, endLdt);
        List<Object[]> prevChargerMetrics = transactionRepository.aggregateChargerMetrics(companyId, filter.getSiteId(), prevStartLdt, prevEndLdt);

        List<Object[]> connMetrics = transactionRepository.aggregateConnectorMetrics(companyId, filter.getSiteId(), startLdt, endLdt);
        List<Object[]> prevConnMetrics = transactionRepository.aggregateConnectorMetrics(companyId, filter.getSiteId(), prevStartLdt, prevEndLdt);

        Map<Long, Object[]> siteMetricsMap = siteMetrics.stream().collect(Collectors.toMap(r -> (Long) r[0], r -> r, (r1, r2) -> r1));
        Map<Long, Object[]> prevSiteMetricsMap = prevSiteMetrics.stream().collect(Collectors.toMap(r -> (Long) r[0], r -> r, (r1, r2) -> r1));

        Map<String, Object[]> chargerMetricsMap = chargerMetrics.stream().collect(Collectors.toMap(r -> (String) r[0], r -> r, (r1, r2) -> r1));
        Map<String, Object[]> prevChargerMetricsMap = prevChargerMetrics.stream().collect(Collectors.toMap(r -> (String) r[0], r -> r, (r1, r2) -> r1));

        Map<String, Object[]> connMetricsMap = connMetrics.stream().collect(Collectors.toMap(r -> r[0] + "_" + r[1], r -> r, (r1, r2) -> r1));
        Map<String, Object[]> prevConnMetricsMap = prevConnMetrics.stream().collect(Collectors.toMap(r -> r[0] + "_" + r[1], r -> r, (r1, r2) -> r1));

        List<Site> sites = getFilteredSites(companyId, filter);

        Map<Long, List<Charger>> chargersBySite = chargerRepository.findAll().stream()
                .filter(c -> c.getSiteId() != null)
                .collect(Collectors.groupingBy(Charger::getSiteId));

        Map<String, List<ConnectorStatus>> connectorsByCharger = connectorStatusRepository.findAll().stream()
                .filter(cs -> cs.getChargerId() != null)
                .collect(Collectors.groupingBy(ConnectorStatus::getChargerId));

        List<HierarchyDetailItemResponse> itemList = new ArrayList<>();
        String requestedLevel = filter.getLevel() != null ? filter.getLevel().trim().toUpperCase() : "ALL";
        String search = filter.getSearch() != null ? filter.getSearch().trim().toLowerCase() : null;

        for (Site site : sites) {
            String state = (site.getAddress() != null && site.getAddress().getState() != null) ? site.getAddress().getState() : "Other States";
            String city = (site.getAddress() != null && site.getAddress().getCity() != null) ? site.getAddress().getCity() : "Other Cities";
            List<Charger> siteChargers = chargersBySite.getOrDefault(site.getId(), List.of());

            // Site Item
            if ("ALL".equals(requestedLevel) || "SITE".equals(requestedLevel)) {
                Object[] curRow = siteMetricsMap.get(site.getId());
                Object[] prevRow = prevSiteMetricsMap.get(site.getId());

                BigDecimal revenue = curRow != null ? defaultZero((BigDecimal) curRow[1]) : BigDecimal.ZERO;
                BigDecimal prevRev = prevRow != null ? defaultZero((BigDecimal) prevRow[1]) : BigDecimal.ZERO;
                Double energyKwh = curRow != null ? defaultZero((Double) curRow[2]) : 0.0;
                Long sessions = curRow != null ? (Long) curRow[3] : 0L;

                BigDecimal avgRev = sessions > 0 ? revenue.divide(BigDecimal.valueOf(sessions), 2, RoundingMode.HALF_UP) : BigDecimal.ZERO;
                double growth = calculateBigDecimalChange(revenue, prevRev);

                long totalConnectorsForSite = siteChargers.stream()
                        .mapToLong(c -> connectorsByCharger.getOrDefault(c.getId(), List.of()).size())
                        .sum();

                if (search == null || site.getSiteName().toLowerCase().contains(search) || city.toLowerCase().contains(search) || state.toLowerCase().contains(search)) {
                    itemList.add(HierarchyDetailItemResponse.builder()
                            .level("Site")
                            .nodeId("site_" + site.getId())
                            .name(site.getSiteName())
                            .state(state)
                            .city(city)
                            .location(city)
                            .siteId(site.getId())
                            .siteName(site.getSiteName())
                            .revenue(revenue.setScale(2, RoundingMode.HALF_UP))
                            .energyConsumedKwh(round(energyKwh))
                            .energyConsumedMwh(round(energyKwh / 1000.0))
                            .sessions(sessions)
                            .avgRevenuePerSession(avgRev.setScale(2, RoundingMode.HALF_UP))
                            .growth(round(growth))
                            .chargers((long) siteChargers.size())
                            .connectors(totalConnectorsForSite)
                            .build());
                }
            }

            // Chargers & Connectors
            for (Charger charger : siteChargers) {
                if (filter.getChargerId() != null && !filter.getChargerId().equalsIgnoreCase(charger.getId())) {
                    continue;
                }

                List<ConnectorStatus> chargerConnectors = connectorsByCharger.getOrDefault(charger.getId(), List.of());

                if ("ALL".equals(requestedLevel) || "CHARGER".equals(requestedLevel)) {
                    Object[] curRow = chargerMetricsMap.get(charger.getId());
                    Object[] prevRow = prevChargerMetricsMap.get(charger.getId());

                    BigDecimal revenue = curRow != null ? defaultZero((BigDecimal) curRow[1]) : BigDecimal.ZERO;
                    BigDecimal prevRev = prevRow != null ? defaultZero((BigDecimal) prevRow[1]) : BigDecimal.ZERO;
                    Double energyKwh = curRow != null ? defaultZero((Double) curRow[2]) : 0.0;
                    Long sessions = curRow != null ? (Long) curRow[3] : 0L;

                    BigDecimal avgRev = sessions > 0 ? revenue.divide(BigDecimal.valueOf(sessions), 2, RoundingMode.HALF_UP) : BigDecimal.ZERO;
                    double growth = calculateBigDecimalChange(revenue, prevRev);

                    String chargerName = charger.getId();

                    if (search == null || chargerName.toLowerCase().contains(search) || site.getSiteName().toLowerCase().contains(search) || city.toLowerCase().contains(search)) {
                        itemList.add(HierarchyDetailItemResponse.builder()
                                .level("Charger")
                                .nodeId("charger_" + charger.getId())
                                .name(chargerName)
                                .state(state)
                                .city(city)
                                .location(city)
                                .siteId(site.getId())
                                .siteName(site.getSiteName())
                                .chargerId(charger.getId())
                                .revenue(revenue.setScale(2, RoundingMode.HALF_UP))
                                .energyConsumedKwh(round(energyKwh))
                                .energyConsumedMwh(round(energyKwh / 1000.0))
                                .sessions(sessions)
                                .avgRevenuePerSession(avgRev.setScale(2, RoundingMode.HALF_UP))
                                .growth(round(growth))
                                .chargers(1L)
                                .connectors((long) chargerConnectors.size())
                                .build());
                    }
                }

                if ("ALL".equals(requestedLevel) || "CONNECTOR".equals(requestedLevel)) {
                    for (ConnectorStatus cs : chargerConnectors) {
                        if (filter.getConnectorId() != null && !filter.getConnectorId().equals(cs.getConnectorId())) {
                            continue;
                        }

                        String connKey = charger.getId() + "_" + cs.getConnectorId();
                        Object[] curRow = connMetricsMap.get(connKey);
                        Object[] prevRow = prevConnMetricsMap.get(connKey);

                        BigDecimal revenue = curRow != null ? defaultZero((BigDecimal) curRow[2]) : BigDecimal.ZERO;
                        BigDecimal prevRev = prevRow != null ? defaultZero((BigDecimal) prevRow[2]) : BigDecimal.ZERO;
                        Double energyKwh = curRow != null ? defaultZero((Double) curRow[3]) : 0.0;
                        Long sessions = curRow != null ? (Long) curRow[4] : 0L;

                        BigDecimal avgRev = sessions > 0 ? revenue.divide(BigDecimal.valueOf(sessions), 2, RoundingMode.HALF_UP) : BigDecimal.ZERO;
                        double growth = calculateBigDecimalChange(revenue, prevRev);

                        String connectorName = "Connector " + cs.getConnectorId() + " (" + cs.getConnectorType() + ")";

                        if (search == null || connectorName.toLowerCase().contains(search) || charger.getId().toLowerCase().contains(search)) {
                            itemList.add(HierarchyDetailItemResponse.builder()
                                    .level("Connector")
                                    .nodeId("connector_" + connKey)
                                    .name(connectorName)
                                    .state(state)
                                    .city(city)
                                    .location(city)
                                    .siteId(site.getId())
                                    .siteName(site.getSiteName())
                                    .chargerId(charger.getId())
                                    .connectorId(cs.getConnectorId())
                                    .revenue(revenue.setScale(2, RoundingMode.HALF_UP))
                                    .energyConsumedKwh(round(energyKwh))
                                    .energyConsumedMwh(round(energyKwh / 1000.0))
                                    .sessions(sessions)
                                    .avgRevenuePerSession(avgRev.setScale(2, RoundingMode.HALF_UP))
                                    .growth(round(growth))
                                    .chargers(1L)
                                    .connectors(1L)
                                    .build());
                        }
                    }
                }
            }
        }

        // Sorting
        Comparator<HierarchyDetailItemResponse> comparator = getComparator(filter.getSortBy(), filter.getSortOrder());
        itemList.sort(comparator);

        // Pagination
        int pageNo = filter.getPage() != null && filter.getPage() >= 0 ? filter.getPage() : 0;
        int pageSize = filter.getSize() != null && filter.getSize() > 0 ? filter.getSize() : 5;
        int totalElements = itemList.size();
        int totalPages = (int) Math.ceil((double) totalElements / pageSize);

        int fromIndex = Math.min(pageNo * pageSize, totalElements);
        int toIndex = Math.min(fromIndex + pageSize, totalElements);

        List<HierarchyDetailItemResponse> pagedContent = fromIndex < toIndex ? itemList.subList(fromIndex, toIndex) : Collections.emptyList();

        return PageResponse.<HierarchyDetailItemResponse>builder()
                .content(pagedContent)
                .page(pageNo)
                .size(pageSize)
                .totalElements(totalElements)
                .totalPages(totalPages)
                .hasNext(pageNo < totalPages - 1)
                .hasPrevious(pageNo > 0)
                .build();
    }

    private List<Site> getFilteredSites(Long companyId, HierarchyFilterRequest filter) {
        List<Site> sites = filter.getSiteId() != null
                ? siteRepository.findByIdAndIsDeletedFalse(filter.getSiteId()).map(List::of).orElse(List.of())
                : (companyId != null ? siteRepository.findAllByCompanyIdAndIsDeletedFalse(companyId) : siteRepository.findAllByIsDeletedFalse());

        if (filter.getState() != null && !filter.getState().isBlank()) {
            String filterState = filter.getState().trim();
            sites = sites.stream()
                    .filter(s -> s.getAddress() != null && filterState.equalsIgnoreCase(s.getAddress().getState()))
                    .collect(Collectors.toList());
        }

        String filterCity = filter.getResolvedCity();
        if (filterCity != null && !filterCity.isBlank()) {
            sites = sites.stream()
                    .filter(s -> s.getAddress() != null && filterCity.equalsIgnoreCase(s.getAddress().getCity()))
                    .collect(Collectors.toList());
        }

        return sites;
    }

    private Comparator<HierarchyDetailItemResponse> getComparator(String sortBy, String sortOrder) {
        boolean asc = "asc".equalsIgnoreCase(sortOrder);
        String field = sortBy != null ? sortBy.toLowerCase() : "revenue";

        Comparator<HierarchyDetailItemResponse> comp;
        switch (field) {
            case "name":
                comp = Comparator.comparing(HierarchyDetailItemResponse::getName, Comparator.nullsLast(String::compareToIgnoreCase));
                break;
            case "sessions":
                comp = Comparator.comparing(HierarchyDetailItemResponse::getSessions, Comparator.nullsLast(Long::compareTo));
                break;
            case "energy":
                comp = Comparator.comparing(HierarchyDetailItemResponse::getEnergyConsumedKwh, Comparator.nullsLast(Double::compareTo));
                break;
            case "growth":
                comp = Comparator.comparing(HierarchyDetailItemResponse::getGrowth, Comparator.nullsLast(Double::compareTo));
                break;
            case "level":
                comp = Comparator.comparing(HierarchyDetailItemResponse::getLevel, Comparator.nullsLast(String::compareToIgnoreCase));
                break;
            case "revenue":
            default:
                comp = Comparator.comparing(HierarchyDetailItemResponse::getRevenue, Comparator.nullsLast(BigDecimal::compareTo));
                break;
        }

        return asc ? comp : comp.reversed();
    }

    private ZoneId parseZoneId(String timezone) {
        if (timezone == null || timezone.isBlank()) {
            return DEFAULT_ZONE;
        }
        try {
            return ZoneId.of(timezone);
        } catch (Exception e) {
            log.warn("Invalid timezone string: '{}', falling back to UTC", timezone);
            return DEFAULT_ZONE;
        }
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
            return new DateRange(
                    startDate.atStartOfDay(zone).toInstant(),
                    endDate.plusDays(1).atStartOfDay(zone).toInstant(),
                    dayCount
            );
        }

        int resolvedDays = days == null ? 30 : days;
        if (resolvedDays < 0) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "days must be 0 or a positive number");
        }
        LocalDate today = LocalDate.now(zone);
        LocalDate resolvedStartDate = resolvedDays == 0 ? today : today.minusDays(resolvedDays - 1L);
        LocalDate resolvedEndDate = today;
        long dayCount = resolvedDays == 0 ? 1 : resolvedDays;

        return new DateRange(
                resolvedStartDate.atStartOfDay(zone).toInstant(),
                resolvedEndDate.plusDays(1).atStartOfDay(zone).toInstant(),
                dayCount
        );
    }

    private record DateRange(java.time.Instant startUtc, java.time.Instant endUtc, long days) {}

    private BigDecimal defaultZero(BigDecimal val) {
        return val != null ? val : BigDecimal.ZERO;
    }

    private Double defaultZero(Double val) {
        return val != null ? val : 0.0;
    }

    private double calculateBigDecimalChange(BigDecimal current, BigDecimal previous) {
        if (previous == null || previous.compareTo(BigDecimal.ZERO) <= 0) {
            return (current != null && current.compareTo(BigDecimal.ZERO) > 0) ? 100.0 : 0.0;
        }
        return current.subtract(previous)
                .multiply(BigDecimal.valueOf(100))
                .divide(previous, 2, RoundingMode.HALF_UP)
                .doubleValue();
    }

    private double calculateDoubleChange(double current, double previous) {
        if (previous <= 0.0) {
            return current > 0.0 ? 100.0 : 0.0;
        }
        return ((current - previous) / previous) * 100.0;
    }

    private double calculateLongChange(long current, long previous) {
        if (previous <= 0) {
            return current > 0 ? 100.0 : 0.0;
        }
        return ((double) (current - previous) / previous) * 100.0;
    }

    private double round(double val) {
        return Math.round(val * 100.0) / 100.0;
    }
}
