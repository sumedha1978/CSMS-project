package com.cstech.cms.repository;

import com.cstech.cms.dto.dashboard.EnergyKpiResponse;
import com.cstech.cms.entity.EnergyKpi;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface EnergyKpiRepository extends JpaRepository<EnergyKpi, Long> {

    Optional<EnergyKpi> findByKpiDateAndChargerId(LocalDate kpiDate, String chargerId);
    Optional<EnergyKpi> findByKpiDateAndChargerIdAndCompanyId(LocalDate kpiDate, String chargerId, Long companyId);
    Optional<EnergyKpi> findByKpiDateAndChargerIdAndCompanyIdAndSiteId(LocalDate kpiDate, String chargerId, Long companyId, Long siteId);

    @Query("SELECT new com.cstech.cms.dto.dashboard.EnergyKpiResponse(e.kpiDate, SUM(e.energyConsumedKwh)) " +
           "FROM EnergyKpi e " +
           "WHERE e.kpiDate >= :startDate " +
           "GROUP BY e.kpiDate " +
           "ORDER BY e.kpiDate ASC")
    List<EnergyKpiResponse> getAggregatedEnergyKpi(@Param("startDate") LocalDate startDate);

    @Query("SELECT new com.cstech.cms.dto.dashboard.EnergyKpiResponse(e.kpiDate, SUM(e.energyConsumedKwh)) " +
           "FROM EnergyKpi e " +
           "WHERE e.kpiDate >= :startDate AND e.companyId = :companyId " +
           "GROUP BY e.kpiDate " +
           "ORDER BY e.kpiDate ASC")
    List<EnergyKpiResponse> getAggregatedEnergyKpiByCompanyId(
            @Param("startDate") LocalDate startDate,
            @Param("companyId") Long companyId
    );

    @Query("SELECT new com.cstech.cms.dto.dashboard.EnergyKpiResponse(e.kpiDate, SUM(e.energyConsumedKwh)) " +
           "FROM EnergyKpi e " +
           "WHERE e.kpiDate >= :startDate AND e.siteId = :siteId " +
           "GROUP BY e.kpiDate " +
           "ORDER BY e.kpiDate ASC")
    List<EnergyKpiResponse> getAggregatedEnergyKpiBySiteId(
            @Param("startDate") LocalDate startDate,
            @Param("siteId") Long siteId
    );

    @Query("SELECT new com.cstech.cms.dto.dashboard.EnergyKpiResponse(e.kpiDate, SUM(e.energyConsumedKwh)) " +
           "FROM EnergyKpi e " +
           "WHERE e.kpiDate >= :startDate AND e.companyId = :companyId AND e.siteId = :siteId " +
           "GROUP BY e.kpiDate " +
           "ORDER BY e.kpiDate ASC")
    List<EnergyKpiResponse> getAggregatedEnergyKpiByCompanyIdAndSiteId(
            @Param("startDate") LocalDate startDate,
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId
            );

    @Query("""
            SELECT COALESCE(SUM(e.energyConsumedKwh), 0)
            FROM EnergyKpi e
            WHERE e.kpiDate = :date
            """)
    Double getTodayEnergy(
            @Param("date") LocalDate date
    );

    @Query("""
    SELECT COALESCE(SUM(e.energyConsumedKwh), 0)
    FROM EnergyKpi e
    WHERE e.companyId = :companyId
    AND e.kpiDate = :date
    """)
    Double getTodayEnergyByCompanyId(
            @Param("companyId") Long companyId,
            @Param("date") LocalDate date
    );

    @Query("""
    SELECT COALESCE(SUM(e.energyConsumedKwh), 0)
    FROM EnergyKpi e
    WHERE e.siteId = :siteId
    AND e.kpiDate = :date
    """)
    Double getTodayEnergyBySiteId(
            @Param("siteId") Long siteId,
            @Param("date") LocalDate date
    );

    @Query("""
    SELECT COALESCE(SUM(e.energyConsumedKwh), 0)
    FROM EnergyKpi e
    WHERE e.companyId = :companyId
    AND e.siteId = :siteId
    AND e.kpiDate = :date
    """)
    Double getTodayEnergyByCompanyIdAndSiteId(
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId,
            @Param("date") LocalDate date
    );

    @Query("SELECT e.bucketTimestamp, SUM(e.energyConsumedKwh) " +
           "FROM EnergyKpiHourly e " +
           "WHERE e.bucketTimestamp BETWEEN :start AND :end " +
           "GROUP BY e.bucketTimestamp " +
           "ORDER BY e.bucketTimestamp ASC")
    List<Object[]> getHourlyKpiRange(@Param("start") Instant start, @Param("end") Instant end);

    @Query("SELECT e.bucketTimestamp, SUM(e.energyConsumedKwh) " +
           "FROM EnergyKpiHourly e " +
           "WHERE e.bucketTimestamp BETWEEN :start AND :end AND e.companyId = :companyId " +
           "GROUP BY e.bucketTimestamp " +
           "ORDER BY e.bucketTimestamp ASC")
    List<Object[]> getHourlyKpiByCompanyIdRange(@Param("start") Instant start, @Param("end") Instant end, @Param("companyId") Long companyId);

    @Query("SELECT e.bucketTimestamp, SUM(e.energyConsumedKwh) " +
           "FROM EnergyKpiHourly e " +
           "WHERE e.bucketTimestamp BETWEEN :start AND :end AND e.siteId = :siteId " +
           "GROUP BY e.bucketTimestamp " +
           "ORDER BY e.bucketTimestamp ASC")
    List<Object[]> getHourlyKpiBySiteIdRange(@Param("start") Instant start, @Param("end") Instant end, @Param("siteId") Long siteId);

    @Query("SELECT e.bucketTimestamp, SUM(e.energyConsumedKwh) " +
           "FROM EnergyKpiHourly e " +
           "WHERE e.bucketTimestamp BETWEEN :start AND :end AND e.companyId = :companyId AND e.siteId = :siteId " +
           "GROUP BY e.bucketTimestamp " +
           "ORDER BY e.bucketTimestamp ASC")
    List<Object[]> getHourlyKpiByCompanyIdAndSiteIdRange(
            @Param("start") Instant start,
            @Param("end") Instant end,
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId
    );

    @Query("SELECT e.bucketTimestamp, SUM(e.energyConsumedKwh) " +
           "FROM EnergyKpiHourly e " +
           "WHERE e.kpiDate = :date " +
           "GROUP BY e.bucketTimestamp " +
           "ORDER BY e.bucketTimestamp ASC")
    List<Object[]> getHourlyKpi(@Param("date") LocalDate date);

    @Query("SELECT e.bucketTimestamp, SUM(e.energyConsumedKwh) " +
           "FROM EnergyKpiHourly e " +
           "WHERE e.kpiDate = :date AND e.companyId = :companyId " +
           "GROUP BY e.bucketTimestamp " +
           "ORDER BY e.bucketTimestamp ASC")
    List<Object[]> getHourlyKpiByCompanyId(@Param("date") LocalDate date, @Param("companyId") Long companyId);

    @Query("SELECT e.bucketTimestamp, SUM(e.energyConsumedKwh) " +
           "FROM EnergyKpiHourly e " +
           "WHERE e.kpiDate = :date AND e.siteId = :siteId " +
           "GROUP BY e.bucketTimestamp " +
           "ORDER BY e.bucketTimestamp ASC")
    List<Object[]> getHourlyKpiBySiteId(@Param("date") LocalDate date, @Param("siteId") Long siteId);

    @Query("SELECT e.bucketTimestamp, SUM(e.energyConsumedKwh) " +
           "FROM EnergyKpiHourly e " +
           "WHERE e.kpiDate = :date AND e.companyId = :companyId AND e.siteId = :siteId " +
           "GROUP BY e.bucketTimestamp " +
           "ORDER BY e.bucketTimestamp ASC")
    List<Object[]> getHourlyKpiByCompanyIdAndSiteId(
            @Param("date") LocalDate date,
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId
    );

    @Query("""
    SELECT COALESCE(SUM(e.energyConsumedKwh), 0)
    FROM EnergyKpi e
    WHERE e.companyId = :companyId
    """)
    Double getTotalEnergyByCompanyId(
            @Param("companyId") Long companyId
    );

    @Query("""
    SELECT COALESCE(SUM(e.energyConsumedKwh), 0)
    FROM EnergyKpi e
    """)
    Double getTotalEnergy();

    @Query("""
    SELECT COALESCE(SUM(e.energyConsumedKwh), 0)
    FROM EnergyKpi e
    WHERE e.siteId = :siteId
    """)
    Double getTotalEnergyBySiteId(
            @Param("siteId") Long siteId
    );

    @Query("""
    SELECT COALESCE(SUM(e.energyConsumedKwh), 0)
    FROM EnergyKpi e
    WHERE e.companyId = :companyId
    AND e.siteId = :siteId
    """)
    Double getTotalEnergyByCompanyIdAndSiteId(
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId
    );
}
