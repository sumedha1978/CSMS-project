package com.cstech.cms.service.impl;

import com.cstech.cms.dto.analytics.HealthOverviewResponse;
import com.cstech.cms.dto.analytics.HealthVsRevenueDailyResponse;
import com.cstech.cms.dto.analytics.HealthVsRevenueHourlyResponse;
import com.cstech.cms.dto.analytics.SiteAlertsSummaryResponse;
import com.cstech.cms.dto.analytics.SiteUtilizationHeatmapResponse;
import com.cstech.cms.dto.analytics.TopIssueResponse;
import com.cstech.cms.entity.ChargerAlertSummary;
import com.cstech.cms.entity.Site;
import com.cstech.cms.enums.AlertType;
import com.cstech.cms.repository.AlertRepository;
import com.cstech.cms.repository.ChargerAlertSummaryRepository;
import com.cstech.cms.repository.CompanyRepository;
import com.cstech.cms.repository.SiteHealthSnapshotRepository;
import com.cstech.cms.repository.SiteRepository;
import com.cstech.cms.repository.TransactionRepository;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.utility.TenantSecurityUtil;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockedStatic;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mockStatic;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AnalyticsServiceImplTest {

    @Mock
    private AlertRepository alertRepository;

    @Mock
    private SiteRepository siteRepository;

    @Mock
    private ChargerAlertSummaryRepository chargerAlertSummaryRepository;

    @Mock
    private SiteHealthSnapshotRepository snapshotRepository;

    @Mock
    private TransactionRepository transactionRepository;

    @Mock
    private CompanyRepository companyRepository;

    @Mock
    private com.cstech.cms.repository.ChargerRepository chargerRepository;

    @Mock
    private com.cstech.cms.service.SiteTelemetryService siteTelemetryService;

    @InjectMocks
    private AnalyticsServiceImpl analyticsService;

    private MockedStatic<TenantSecurityUtil> tenantSecurityUtilMockedStatic;

    @BeforeEach
    void setUp() {
        tenantSecurityUtilMockedStatic = mockStatic(TenantSecurityUtil.class);
    }

    @AfterEach
    void tearDown() {
        tenantSecurityUtilMockedStatic.close();
    }

    @Test
    void getTopIssues_ShouldReturnPageOfTopIssueResponseWithSitesCount() {
        // Arrange
        Long companyId = 1L;
        Long siteId = null;
        Integer days = 30;
        String search = null;
        Integer page = 0;
        Integer size = 10;

        tenantSecurityUtilMockedStatic.when(TenantSecurityUtil::isGlobalSuperAdmin).thenReturn(false);
        tenantSecurityUtilMockedStatic.when(TenantSecurityUtil::currentCompanyIdOrFail).thenReturn(companyId);

        TopIssueResponse issue1 = new TopIssueResponse("ErrorCode1", 10L, AlertType.CHARGER, "Cause 1", 2L);
        TopIssueResponse issue2 = new TopIssueResponse("ErrorCode2", 5L, AlertType.CONNECTOR, "Cause 2", 1L);

        Pageable pageable = PageRequest.of(page, size);
        Page<TopIssueResponse> issuePage = new PageImpl<>(List.of(issue1, issue2), pageable, 2);

        when(alertRepository.findTopIssues(eq(companyId), eq(siteId), any(LocalDateTime.class), any(LocalDateTime.class), eq(null), eq(pageable)))
                .thenReturn(issuePage);

        // Act
        PageResponse<TopIssueResponse> result = analyticsService.getTopIssues(siteId, days, null, null, search, page, size);

        // Assert
        assertNotNull(result);
        assertEquals(2, result.getContent().size());

        TopIssueResponse resultIssue1 = result.getContent().get(0);
        assertEquals("ErrorCode1", resultIssue1.getErrorCode());
        assertEquals(10L, resultIssue1.getCount());
        assertEquals(2L, resultIssue1.getAffectedSitesCount());

        TopIssueResponse resultIssue2 = result.getContent().get(1);
        assertEquals("ErrorCode2", resultIssue2.getErrorCode());
        assertEquals(5L, resultIssue2.getCount());
        assertEquals(1L, resultIssue2.getAffectedSitesCount());

    }

    @Test
    void getTopIssues_ShouldCalculateHealthImpactAndSeverityCorrectly() {
        // Arrange
        Long companyId = 1L;
        Long siteId = 10L;
        Integer days = 30;
        String search = null;
        Integer page = 0;
        Integer size = 10;

        tenantSecurityUtilMockedStatic.when(TenantSecurityUtil::isGlobalSuperAdmin).thenReturn(false);
        tenantSecurityUtilMockedStatic.when(TenantSecurityUtil::currentCompanyIdOrFail).thenReturn(companyId);

        when(siteRepository.findByIdAndCompanyIdAndIsDeletedFalse(siteId, companyId))
                .thenReturn(java.util.Optional.of(Site.builder().id(siteId).companyId(companyId).build()));

        // We mock 100 chargers in total
        when(chargerRepository.countBySiteId(siteId)).thenReturn(100L);

        LocalDateTime now = LocalDateTime.now(java.time.ZoneOffset.UTC);

        // 1. HeartbeatTimeout: count = 3, type = AlertType.CHARGER, cause = "Timeout", affectedSitesCount = 1
        // affectedChargersCount = 2
        // firstOccurrence = now - 45 mins
        // latestOccurrence = now
        // resolved = false
        LocalDateTime firstOccurrenceHeartbeat = now.minusMinutes(45);
        TopIssueResponse issueHeartbeat = new TopIssueResponse(
                "HeartbeatTimeout", 3L, AlertType.CHARGER, "Timeout", 1L,
                2L, firstOccurrenceHeartbeat, now, false, null
        );

        // 2. Disconnected: count = 159, type = AlertType.CHARGER, cause = "WebSocket loss", affectedSitesCount = 2
        // affectedChargersCount = 30
        // firstOccurrence = now - 10 hours
        // latestOccurrence = now
        // resolved = false
        LocalDateTime firstOccurrenceDisconnected = now.minusHours(10);
        TopIssueResponse issueDisconnected = new TopIssueResponse(
                "Disconnected", 159L, AlertType.CHARGER, "WebSocket loss", 2L,
                30L, firstOccurrenceDisconnected, now, false, null
        );

        // 3. EnergySpike: count = 1, type = AlertType.CONNECTOR, cause = "Spike", affectedSitesCount = 1
        // affectedChargersCount = 1
        // firstOccurrence = now
        // latestOccurrence = now
        // resolved = false
        TopIssueResponse issueEnergySpike = new TopIssueResponse(
                "EnergySpike", 1L, AlertType.CONNECTOR, "Spike", 1L,
                1L, now, now, false, null
        );

        // 4. RebootWithActiveTx: count = 1, type = AlertType.CHARGER, cause = "Reboot", affectedSitesCount = 1
        // affectedChargersCount = 1
        // firstOccurrence = now
        // latestOccurrence = now
        // resolved = false
        TopIssueResponse issueReboot = new TopIssueResponse(
                "RebootWithActiveTx", 1L, AlertType.CHARGER, "Reboot", 1L,
                1L, now, now, false, null
        );

        // 5. ConnectorUnavailable (RESOLVED): count = 2, type = AlertType.CONNECTOR, cause = "Unavailable", affectedSitesCount = 1
        // affectedChargersCount = 1
        // firstOccurrence = now - 5 hours
        // latestOccurrence = now - 4 hours
        // resolved = true, latestResolvedAt = now - 4 hours
        LocalDateTime firstConnector = now.minusHours(5);
        LocalDateTime lastConnector = now.minusHours(4);
        TopIssueResponse issueConnector = new TopIssueResponse(
                "ConnectorUnavailable", 2L, AlertType.CONNECTOR, "Unavailable", 1L,
                1L, firstConnector, lastConnector, true, lastConnector
        );

        Pageable pageable = PageRequest.of(page, size);
        Page<TopIssueResponse> issuePage = new PageImpl<>(
                List.of(issueHeartbeat, issueDisconnected, issueEnergySpike, issueReboot, issueConnector), 
                pageable, 5
        );

        when(alertRepository.findTopIssues(eq(companyId), eq(siteId), any(LocalDateTime.class), any(LocalDateTime.class), eq(null), eq(pageable)))
                .thenReturn(issuePage);

        // Act
        PageResponse<TopIssueResponse> result = analyticsService.getTopIssues(siteId, days, null, null, search, page, size);

        // Assert
        assertNotNull(result);
        assertEquals(5, result.getContent().size());

        // HeartbeatTimeout validation
        // Base Impact = 20.0
        // Frequency Multiplier = 1.0
        // Scope Multiplier = 1.0
        // Duration Multiplier = 1.0 (45 mins < 1 hour)
        // Raw Health Impact = 20 * 1.0 * 1.0 * 1.0 = 20.0 => clamped to -20.0
        // Severity = CRITICAL
        TopIssueResponse resHeartbeat = result.getContent().get(0);
        assertEquals("HeartbeatTimeout", resHeartbeat.getErrorCode());
        assertEquals(-20.0, resHeartbeat.getHealthImpact());
        assertEquals("CRITICAL", resHeartbeat.getSeverity());

        // Disconnected validation
        // Base Impact = 15.0
        // Frequency Multiplier = 2.0 (count = 159 > 100)
        // Scope Multiplier = 1.5 (30% is between 25% and 50%)
        // Duration Multiplier = 1.5 (10 hours is between 6 and 24 hours)
        // Raw Health Impact = 15 * 2.0 * 1.5 * 1.5 = 67.5 => clamped to -25.0
        // Severity = CRITICAL
        TopIssueResponse resDisconnected = result.getContent().get(1);
        assertEquals("Disconnected", resDisconnected.getErrorCode());
        assertEquals(-25.0, resDisconnected.getHealthImpact());
        assertEquals("CRITICAL", resDisconnected.getSeverity());

        // EnergySpike validation
        // Base Impact = 5.0
        // Frequency Multiplier = 1.0
        // Scope Multiplier = 1.0
        // Duration Multiplier = 1.0
        // Raw Health Impact = 5 * 1.0 * 1.0 * 1.0 = 5.0 => clamped to -5.0
        // Severity = INFO (since -5.0 >= -5.0)
        TopIssueResponse resEnergySpike = result.getContent().get(2);
        assertEquals("EnergySpike", resEnergySpike.getErrorCode());
        assertEquals(-5.0, resEnergySpike.getHealthImpact());
        assertEquals("INFO", resEnergySpike.getSeverity());

        // RebootWithActiveTx validation
        // Base Impact = 12.0
        // Frequency Multiplier = 1.0
        // Scope Multiplier = 1.0
        // Duration Multiplier = 1.0
        // Raw Health Impact = 12 * 1.0 * 1.0 * 1.0 = 12.0 => clamped to -12.0
        // Severity = WARNING (exactly -12.0 is WARNING)
        TopIssueResponse resReboot = result.getContent().get(3);
        assertEquals("RebootWithActiveTx", resReboot.getErrorCode());
        assertEquals(-12.0, resReboot.getHealthImpact());
        assertEquals("WARNING", resReboot.getSeverity());

        // ConnectorUnavailable (RESOLVED) validation
        // Base Impact = 5.0
        // Frequency Multiplier = 1.0
        // Scope Multiplier = 1.0
        // Duration Multiplier = 1.2 (duration = 1 hour, which satisfies <= 6 hours -> 1.2)
        // Raw Health Impact = 5.0 * 1.0 * 1.0 * 1.2 = 6.0 => clamped to -6.0
        // Severity = WARNING (since -6.0 is between -5.0 and -12.0)
        TopIssueResponse resConnector = result.getContent().get(4);
        assertEquals("ConnectorUnavailable", resConnector.getErrorCode());
        assertEquals(-6.0, resConnector.getHealthImpact());
        assertEquals("WARNING", resConnector.getSeverity());
    }

    @Test
    void getSitesAlertsSummary_AsCompanyAdmin_ShouldReturnAllCompanySitesWithSummaries() {
        // Arrange
        Long companyId = 1L;
        tenantSecurityUtilMockedStatic.when(TenantSecurityUtil::isGlobalSuperAdmin).thenReturn(false);
        tenantSecurityUtilMockedStatic.when(TenantSecurityUtil::currentCompanyIdOrFail).thenReturn(companyId);

        Site site1 = Site.builder().id(101L).siteName("Site A").companyId(companyId).isDeleted(false).build();
        Site site2 = Site.builder().id(102L).siteName("Site B").companyId(companyId).isDeleted(false).build();
        when(siteRepository.findAllByCompanyIdAndIsDeletedFalse(companyId)).thenReturn(List.of(site1, site2));

        ChargerAlertSummary summary1 = new ChargerAlertSummary(LocalDateTime.now(), 101L, "CHR-01", companyId, 2L, 3L, 5L, 5L);
        ChargerAlertSummary summary2 = new ChargerAlertSummary(LocalDateTime.now(), 101L, "CHR-02", companyId, 1L, 0L, 2L, 1L);
        when(chargerAlertSummaryRepository.findByCompanyId(companyId)).thenReturn(java.util.Arrays.asList(summary1, null, summary2));

        // Act
        List<SiteAlertsSummaryResponse> result = analyticsService.getSitesAlertsSummary();

        // Assert
        assertNotNull(result);
        assertEquals(2, result.size());

        SiteAlertsSummaryResponse res1 = result.stream().filter(r -> r.getSiteId().equals(101L)).findFirst().orElseThrow();
        assertEquals("Site A", res1.getSiteName());
        assertEquals(3L, res1.getCriticalCount()); // 2 + 1
        assertEquals(3L, res1.getWarningCount());  // 3 + 0
        assertEquals(7L, res1.getResolvedCount()); // 5 + 2
        assertEquals(6L, res1.getActiveCount());   // 5 + 1

        SiteAlertsSummaryResponse res2 = result.stream().filter(r -> r.getSiteId().equals(102L)).findFirst().orElseThrow();
        assertEquals("Site B", res2.getSiteName());
        assertEquals(0L, res2.getCriticalCount());
        assertEquals(0L, res2.getWarningCount());
        assertEquals(0L, res2.getResolvedCount());
        assertEquals(0L, res2.getActiveCount());
    }

    @Test
    void getSitesAlertsSummary_AsSuperAdmin_ShouldReturnAllSitesWithSummaries() {
        // Arrange
        tenantSecurityUtilMockedStatic.when(TenantSecurityUtil::isGlobalSuperAdmin).thenReturn(true);
        tenantSecurityUtilMockedStatic.when(TenantSecurityUtil::currentCompanyIdOrFail).thenReturn(null);

        Site site1 = Site.builder().id(101L).siteName("Site A").companyId(1L).isDeleted(false).build();
        Site site2 = Site.builder().id(102L).siteName("Site B").companyId(2L).isDeleted(false).build();
        when(siteRepository.findAllByIsDeletedFalse()).thenReturn(List.of(site1, site2));

        ChargerAlertSummary summary1 = new ChargerAlertSummary(LocalDateTime.now(), 101L, "CHR-01", 1L, 2L, 3L, 5L, 5L);
        when(chargerAlertSummaryRepository.findAll()).thenReturn(List.of(summary1));

        // Act
        List<SiteAlertsSummaryResponse> result = analyticsService.getSitesAlertsSummary();

        // Assert
        assertNotNull(result);
        assertEquals(2, result.size());

        SiteAlertsSummaryResponse res1 = result.stream().filter(r -> r.getSiteId().equals(101L)).findFirst().orElseThrow();
        assertEquals("Site A", res1.getSiteName());
        assertEquals(2L, res1.getCriticalCount());
        assertEquals(3L, res1.getWarningCount());
        assertEquals(5L, res1.getResolvedCount());
        assertEquals(5L, res1.getActiveCount());
    }

    @Test
    void getHealthVsRevenue_Daily_ShouldReturnDailyStatusCorrectly() {
        // Arrange
        Long companyId = 1L;
        Long siteId = 10L;
        Integer days = 2;

        tenantSecurityUtilMockedStatic.when(TenantSecurityUtil::isGlobalSuperAdmin).thenReturn(false);
        tenantSecurityUtilMockedStatic.when(TenantSecurityUtil::currentCompanyIdOrFail).thenReturn(companyId);

        when(siteRepository.findByIdAndCompanyIdAndIsDeletedFalse(siteId, companyId))
                .thenReturn(java.util.Optional.of(Site.builder().id(siteId).companyId(companyId).build()));

        when(siteRepository.findTimezoneById(siteId)).thenReturn(java.util.Optional.of("UTC"));

        // Mock daily health score: one date (yesterday) is 95.0, one (today) is 65.0
        LocalDate today = LocalDate.now(ZoneId.of("UTC"));
        LocalDate yesterday = today.minusDays(1);

        Object[] healthRow1 = new Object[]{yesterday, 95.0};
        Object[] healthRow2 = new Object[]{today, 65.0};
        List<Object[]> dailyHealth = new java.util.ArrayList<>();
        dailyHealth.add(healthRow1);
        dailyHealth.add(healthRow2);
        when(snapshotRepository.aggregateDailyHealth(eq(companyId), eq(siteId), any(Instant.class), any(Instant.class), eq("UTC")))
                .thenReturn(dailyHealth);

        // Mock daily revenue: yesterday is 100.0, today is 50.0
        Object[] revRow1 = new Object[]{yesterday, new BigDecimal("100.00")};
        Object[] revRow2 = new Object[]{today, new BigDecimal("50.00")};
        List<Object[]> dailyRevenue = new java.util.ArrayList<>();
        dailyRevenue.add(revRow1);
        dailyRevenue.add(revRow2);
        when(transactionRepository.aggregateDailyRevenue(eq(companyId), eq(siteId), any(LocalDateTime.class), any(LocalDateTime.class)))
                .thenReturn(dailyRevenue);

        // Act
        List<?> result = analyticsService.getHealthVsRevenue(siteId, days, null, null, null);

        // Assert
        assertNotNull(result);
        assertEquals(2, result.size());

        HealthVsRevenueDailyResponse day1 = (HealthVsRevenueDailyResponse) result.get(0);
        assertEquals(yesterday, day1.getDate());
        assertEquals(95.0, day1.getHealthScore());
        assertEquals(new BigDecimal("100.00"), day1.getRevenue());
        assertEquals("HEALTHY", day1.getStatus());

        HealthVsRevenueDailyResponse day2 = (HealthVsRevenueDailyResponse) result.get(1);
        assertEquals(today, day2.getDate());
        assertEquals(65.0, day2.getHealthScore());
        assertEquals(new BigDecimal("50.00"), day2.getRevenue());
        assertEquals("CRITICAL", day2.getStatus());
    }

    @Test
    void getHealthVsRevenue_Hourly_ShouldReturnHourlyStatusCorrectly() {
        // Arrange
        Long companyId = 1L;
        Long siteId = 10L;
        Integer days = 0; // Hourly

        tenantSecurityUtilMockedStatic.when(TenantSecurityUtil::isGlobalSuperAdmin).thenReturn(false);
        tenantSecurityUtilMockedStatic.when(TenantSecurityUtil::currentCompanyIdOrFail).thenReturn(companyId);

        when(siteRepository.findByIdAndCompanyIdAndIsDeletedFalse(siteId, companyId))
                .thenReturn(java.util.Optional.of(Site.builder().id(siteId).companyId(companyId).build()));

        when(siteRepository.findTimezoneById(siteId)).thenReturn(java.util.Optional.of("UTC"));

        // Mock hourly health score
        LocalDate todayDate = LocalDate.now(ZoneId.of("UTC"));
        Instant startUtc = todayDate.atStartOfDay(ZoneId.of("UTC")).toInstant();

        Object[] healthRow = new Object[]{startUtc, 85.0};
        List<Object[]> hourlyHealth = new java.util.ArrayList<>();
        hourlyHealth.add(healthRow);
        when(snapshotRepository.aggregateHourlyHealth(eq(companyId), eq(siteId), eq(startUtc), any(Instant.class)))
                .thenReturn(hourlyHealth);

        // Mock hourly revenue
        Object[] revRow = new Object[]{startUtc, new BigDecimal("45.00")};
        List<Object[]> hourlyRevenue = new java.util.ArrayList<>();
        hourlyRevenue.add(revRow);
        when(transactionRepository.aggregateHourlyRevenue(eq(companyId), eq(siteId), any(LocalDateTime.class), any(LocalDateTime.class)))
                .thenReturn(hourlyRevenue);

        // Act
        List<?> result = analyticsService.getHealthVsRevenue(siteId, days, null, null, null);

        // Assert
        assertNotNull(result);
        assertEquals(25, result.size()); // 24 hours + start (0 to 24 inclusive is 25 items)

        HealthVsRevenueHourlyResponse hour0 = (HealthVsRevenueHourlyResponse) result.get(0);
        assertEquals(85.0, hour0.getHealthScore());
        assertEquals(new BigDecimal("45.00"), hour0.getRevenue());
        assertEquals("WARNING", hour0.getStatus());
    }

    @Test
    void getHealthOverview_ShouldReturnHealthOverviewSuccessfully() {
        // Arrange
        Long companyId = 1L;
        Long siteId = 101L;
        Integer days = 30;

        tenantSecurityUtilMockedStatic.when(TenantSecurityUtil::isGlobalSuperAdmin).thenReturn(false);
        tenantSecurityUtilMockedStatic.when(TenantSecurityUtil::currentCompanyIdOrFail).thenReturn(companyId);

        when(siteRepository.findByIdAndCompanyIdAndIsDeletedFalse(siteId, companyId))
                .thenReturn(java.util.Optional.of(Site.builder().id(siteId).companyId(companyId).build()));

        when(snapshotRepository.getAverageHealthScoreFiltered(eq(companyId), eq(siteId), any(Instant.class), any(Instant.class)))
                .thenReturn(85.5);

        when(alertRepository.countAlertsFiltered(eq(companyId), eq(siteId), eq(com.cstech.cms.enums.AlertSeverity.CRITICAL), any(LocalDateTime.class), any(LocalDateTime.class)))
                .thenReturn(2L);
        when(alertRepository.countAlertsFiltered(eq(companyId), eq(siteId), eq(com.cstech.cms.enums.AlertSeverity.WARNING), any(LocalDateTime.class), any(LocalDateTime.class)))
                .thenReturn(3L);

        com.cstech.cms.dto.siteTelemetry.SiteUtilizationResponse utilization = com.cstech.cms.dto.siteTelemetry.SiteUtilizationResponse.builder()
                .available(5.0)
                .occupied(2.0)
                .faulted(1.0)
                .offline(1.0)
                .build();
        when(snapshotRepository.getUtilization(eq(companyId), eq(siteId), any(Instant.class), any(Instant.class)))
                .thenReturn(utilization);

        // Act
        HealthOverviewResponse result = analyticsService.getHealthOverview(siteId, days, null, null);

        // Assert
        assertNotNull(result);
        assertEquals(85.5, result.getHealthScore());
        assertEquals("GOOD", result.getStatus());
        assertEquals(2L, result.getCriticalAlerts());
        assertEquals(3L, result.getWarningAlerts());
        assertEquals(5L, result.getTotalAlerts());
        java.util.List<String> expectedRecs = List.of("Resolve charger faults", "Reduce offline duration", "Review transaction failures");
        assertEquals(expectedRecs, result.getRecommendations());
    }

    @Test
    void getUtilizationHeatmap_ShouldReturnCompleteMappingWithAllDaysAndHours() {
        // Arrange
        Long companyId = 1L;
        Long siteId = 101L;
        Integer days = 30;

        tenantSecurityUtilMockedStatic.when(TenantSecurityUtil::isGlobalSuperAdmin).thenReturn(false);
        tenantSecurityUtilMockedStatic.when(TenantSecurityUtil::currentCompanyIdOrFail).thenReturn(companyId);

        when(siteRepository.findByIdAndCompanyIdAndIsDeletedFalse(siteId, companyId))
                .thenReturn(java.util.Optional.of(Site.builder().id(siteId).companyId(companyId).build()));

        ZoneId zone = ZoneId.of("UTC");
        LocalDate today = LocalDate.now(zone);
        LocalDate startDate = today.minusDays(days - 1);

        // Arrange: Only provide data for two specific date-hour buckets
        LocalDate sampleDate1 = startDate.plusDays(0);
        LocalDate sampleDate2 = startDate.plusDays(1);
        Object[] row1 = new Object[]{sampleDate1, 10, 45.5}; // sampleDate1 at 10:00
        Object[] row2 = new Object[]{sampleDate2, 14, 60.0}; // sampleDate2 at 14:00
        when(snapshotRepository.aggregateUtilizationHeatmap(eq(companyId), eq(siteId), any(Instant.class), any(Instant.class), eq("UTC")))
                .thenReturn(List.of(row1, row2));

        // Act
        List<SiteUtilizationHeatmapResponse> result = analyticsService.getUtilizationHeatmap(siteId, days, null, null, "UTC");

        // Assert: Should return exactly 720 rows (30 days * 24 hours)
        assertNotNull(result);
        assertEquals(30 * 24, result.size());

        // Assert: Each calendar date should have exactly 24 hours
        java.util.Map<java.time.LocalDate, Long> hourCountByDate = result.stream()
                .collect(java.util.stream.Collectors.groupingBy(
                        SiteUtilizationHeatmapResponse::getDate,
                        java.util.stream.Collectors.counting()
                ));
        assertEquals(days.intValue(), hourCountByDate.size());
        hourCountByDate.forEach((date, count) -> assertEquals(24L, count, "Date " + date + " should have exactly 24 hours"));

        // Assert: Hours for each date should be 0-23
        for (LocalDate date : hourCountByDate.keySet()) {
            java.util.Set<Integer> hoursForDate = result.stream()
                    .filter(r -> r.getDate().equals(date))
                    .map(SiteUtilizationHeatmapResponse::getHour)
                    .collect(java.util.stream.Collectors.toSet());
            assertEquals(24, hoursForDate.size(), "Date " + date + " should have all 24 hours");
            for (int i = 0; i < 24; i++) {
                assertTrue(hoursForDate.contains(i), "Hour " + i + " should exist for " + date);
            }
        }

        // Assert: Existing data should have correct values
        SiteUtilizationHeatmapResponse sample1 = result.stream()
                .filter(r -> r.getDate().equals(sampleDate1) && r.getHour() == 10)
                .findFirst()
                .orElseThrow();
        assertEquals(45.5, sample1.getUtilization());

        SiteUtilizationHeatmapResponse sample2 = result.stream()
                .filter(r -> r.getDate().equals(sampleDate2) && r.getHour() == 14)
                .findFirst()
                .orElseThrow();
        assertEquals(60.0, sample2.getUtilization());

        // Assert: Missing hours should have 0.0 utilization
        SiteUtilizationHeatmapResponse missing = result.stream()
                .filter(r -> r.getDate().equals(sampleDate1) && r.getHour() == 0)
                .findFirst()
                .orElseThrow();
        assertEquals(0.0, missing.getUtilization());

        // Assert: Date and dayOfWeek should be populated and dayOfWeek should match date
        result.forEach(response -> {
            assertNotNull(response.getDate());
            assertNotNull(response.getDayOfWeek());
            assertEquals(response.getDate().getDayOfWeek().name(), response.getDayOfWeek());
            assertTrue(response.getUtilization() >= 0.0);
        });

        // Assert: Results are sorted by date then hour
        SiteUtilizationHeatmapResponse first = result.get(0);
        SiteUtilizationHeatmapResponse last = result.get(result.size() - 1);
        assertEquals(startDate, first.getDate());
        assertEquals(0, first.getHour());
        assertEquals(today, last.getDate());
        assertEquals(23, last.getHour());
    }

    @Test
    void getHealthCards_ShouldReturnHealthCardsSuccessfully() {
        // Arrange
        Long companyId = 1L;
        Long siteId = 101L;
        Integer days = 30;

        tenantSecurityUtilMockedStatic.when(TenantSecurityUtil::isGlobalSuperAdmin).thenReturn(false);
        tenantSecurityUtilMockedStatic.when(TenantSecurityUtil::currentCompanyIdOrFail).thenReturn(companyId);

        when(siteRepository.findByIdAndCompanyIdAndIsDeletedFalse(siteId, companyId))
                .thenReturn(java.util.Optional.of(Site.builder().id(siteId).companyId(companyId).build()));

        when(chargerRepository.findAllBySiteId(eq(siteId))).thenReturn(List.of());
        when(siteTelemetryService.calculateHealthScore(any())).thenReturn(95.0);

        // Mock consecutive calls for current period and whole period
        when(snapshotRepository.getAverageUptimeFiltered(eq(companyId), eq(siteId), any(Instant.class), any(Instant.class)))
                .thenReturn(98.5)
                .thenReturn(97.35);
        when(snapshotRepository.getAverageOccupancyFiltered(eq(companyId), eq(siteId), any(Instant.class), any(Instant.class)))
                .thenReturn(68.0)
                .thenReturn(66.5);
        when(transactionRepository.getTotalRevenueFiltered(eq(companyId), eq(siteId), any(LocalDateTime.class), any(LocalDateTime.class)))
                .thenReturn(new BigDecimal("125450.00"))
                .thenReturn(new BigDecimal("236875.00"));
        when(transactionRepository.getTotalEnergyFiltered(eq(companyId), eq(siteId), any(LocalDateTime.class), any(LocalDateTime.class)))
                .thenReturn(2450.0)
                .thenReturn(4683.0);

        // Act
        com.cstech.cms.dto.analytics.HealthCardsResponse result = analyticsService.getHealthCards(siteId, days, null, null);

        // Assert
        assertNotNull(result);
        assertEquals(98.5, result.getAverageUptime());
        assertEquals(98.5, result.getUptime());
        assertEquals(1.18, result.getUptimeChange());
        
        assertEquals(68.0, result.getUtilization());
        assertEquals(2.26, result.getUtilizationChange());
        
        assertEquals(new BigDecimal("125450.00"), result.getTotalRevenue());
        assertEquals(-47.04, result.getRevenueChange());
        
        assertEquals(2450.0, result.getEnergyDelivered());
        assertEquals(2450.0, result.getTotalEnergyConsumption());
        assertEquals(-47.68, result.getEnergyChange());
    }
}
