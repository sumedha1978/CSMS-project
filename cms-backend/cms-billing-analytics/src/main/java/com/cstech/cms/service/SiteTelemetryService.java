package com.cstech.cms.service;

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
import com.cstech.cms.request.SiteFilterRequest;
import com.cstech.cms.response.PageResponse;

import java.time.LocalDate;
import java.util.List;

public interface SiteTelemetryService {

    /**
     * Dashboard overview telemetry
     */
    SiteOverviewResponse getOverview();

    /**
     * Site infrastructure telemetry table
     */
    PageResponse<SiteInfrastructureResponse> getInfrastructure(
            SiteFilterRequest request,
            Integer page,
            Integer size,
            String sortBy,
            String sortDirection,
            Integer days,
            LocalDate startDate,
            LocalDate endDate
    );

    /**
     * Site health ranking
     */
    List<SiteHealthRankingResponse> getHealthRanking();

    /**
     * Charger distribution map
     */
    List<SiteDistributionResponse> getDistribution();

    /**
     * Energy trend for selected site
     */
    List<EnergyKpiResponse> getEnergyTrend(
            Long siteId,
            Integer days,
            LocalDate startDate,
            LocalDate endDate
    );

    List<HealthDegradationResponse>
    getHealthDegradation();

    List<SiteHealthTrendResponse>
    getHealthTrend(
            Long siteId,
            Integer days,
            LocalDate startDate,
            LocalDate endDate
    );

    /**
     * Historical charger utilization
     */
    SiteUtilizationResponse getUtilization(Long siteId, Integer days, LocalDate startDate, LocalDate endDate);

    /**
     * Get detailed charger list by status
     */
    List<ChargerDetailsResponse> getChargerDetailsByStatus(String status);

    /**
     * Get site-grouped charger details by status
     */
    List<SiteChargerDetailsResponse> getSiteGroupedChargerDetails(String status);

    double calculateHealthScore(List<Charger> chargers);
    }
