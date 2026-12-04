package com.cstech.cms.repository;

import com.cstech.cms.dto.siteTelemetry.SiteUtilizationResponse;
import com.cstech.cms.entity.SiteHealthSnapshot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Repository
public interface SiteHealthSnapshotRepository
        extends JpaRepository<SiteHealthSnapshot, Long> {

    @Query("SELECT new com.cstech.cms.dto.siteTelemetry.SiteUtilizationResponse(" +
            "AVG(CAST(s.availableChargers as double)), " +
            "AVG(CAST(s.occupiedChargers as double)), " +
            "AVG(CAST(s.faultedChargers as double)), " +
            "AVG(CAST(s.offlineChargers as double))) " +
            "FROM SiteHealthSnapshot s " +
            "WHERE s.companyId = :companyId " +
            "AND (CAST(:siteId AS long) IS NULL OR s.siteId = :siteId) " +
            "AND (CAST(:start AS Instant) IS NULL OR s.snapshotTime >= :start)")
    SiteUtilizationResponse getUtilization(
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId,
            @Param("start") Instant start
    );

    List<SiteHealthSnapshot>
    findBySiteIdOrderBySnapshotTimeDesc(
            Long siteId
    );

    Optional<SiteHealthSnapshot>
    findTopBySiteIdOrderBySnapshotTimeDesc(
            Long siteId
    );

    List<SiteHealthSnapshot>
    findBySnapshotTimeBetween(
            Instant start,
            Instant end
    );
    List<SiteHealthSnapshot>
    findBySiteIdAndSnapshotTimeBetweenOrderBySnapshotTimeAsc(
            Long siteId,
            Instant start,
            Instant end
    );

    Optional<SiteHealthSnapshot>
    findTopBySiteIdAndSnapshotTimeAfterOrderBySnapshotTimeDesc(
            Long siteId,
            Instant time
    );

    @Query("SELECT new com.cstech.cms.dto.siteTelemetry.SiteUtilizationResponse(" +
            "AVG(CAST(s.availableChargers as double)), " +
            "AVG(CAST(s.occupiedChargers as double)), " +
            "AVG(CAST(s.faultedChargers as double)), " +
            "AVG(CAST(s.offlineChargers as double))) " +
            "FROM SiteHealthSnapshot s " +
            "WHERE s.siteId = :siteId " +
            "AND s.snapshotTime >= :start")
    SiteUtilizationResponse getAverageUtilizationBySiteIdAndSnapshotTimeAfter(
            @Param("siteId") Long siteId,
            @Param("start") Instant start
    );

    @Query("SELECT AVG(s.healthScore) FROM SiteHealthSnapshot s WHERE s.siteId = :siteId AND s.snapshotTime >= :start")
    Double getAverageHealthScoreBySiteIdAndSnapshotTimeAfter(@Param("siteId") Long siteId, @Param("start") Instant start);

    @Query("SELECT AVG(s.uptimePercentage) FROM SiteHealthSnapshot s WHERE s.siteId = :siteId AND s.snapshotTime >= :start")
    Double getAverageUptimeBySiteIdAndSnapshotTimeAfter(@Param("siteId") Long siteId, @Param("start") Instant start);

    @Query("SELECT AVG(s.occupancyPercentage) FROM SiteHealthSnapshot s WHERE s.siteId = :siteId AND s.snapshotTime >= :start")
    Double getAverageOccupancyBySiteIdAndSnapshotTimeAfter(@Param("siteId") Long siteId, @Param("start") Instant start);

    @Query("SELECT AVG(s.uptimePercentage) FROM SiteHealthSnapshot s " +
            "WHERE (CAST(:companyId AS long) IS NULL OR s.companyId = :companyId) " +
            "AND (CAST(:siteId AS long) IS NULL OR s.siteId = :siteId) " +
            "AND (CAST(:start AS Instant) IS NULL OR s.snapshotTime >= :start)")
    Double getAverageUptimeFiltered(
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId,
            @Param("start") Instant start
    );

    List<SiteHealthSnapshot>
    findByCompanyIdAndSiteIdAndSnapshotTimeBetweenOrderBySnapshotTimeAsc(
            Long companyId,
            Long siteId,
            Instant start,
            Instant end
    );

    @Query("SELECT s.siteId, AVG(s.healthScore) FROM SiteHealthSnapshot s " +
            "WHERE (CAST(:companyId AS long) IS NULL OR s.companyId = :companyId) " +
            "AND (CAST(:siteId AS long) IS NULL OR s.siteId = :siteId) " +
            "AND s.snapshotTime >= :start " +
            "GROUP BY s.siteId")
    List<Object[]> getAverageHealthBySiteGrouped(
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId,
            @Param("start") Instant start
    );

    @Query(value = """
            SELECT CAST(timezone(:timezone, timezone('UTC', snapshot_time)) AS date) AS bucket_date,
                   AVG(health_score) AS avg_health
            FROM site_health_snapshot
            WHERE (CAST(:companyId AS bigint) IS NULL OR company_id = :companyId)
              AND (CAST(:siteId AS bigint) IS NULL OR site_id = :siteId)
              AND snapshot_time >= :startUtc
            GROUP BY bucket_date
            ORDER BY bucket_date
            """, nativeQuery = true)
    List<Object[]> aggregateDailyHealth(
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId,
            @Param("startUtc") java.time.Instant startUtc,
            @Param("timezone") String timezone
    );

    @Query(value = """
            SELECT date_trunc('hour', snapshot_time) AS bucket_utc,
                   AVG(health_score) AS avg_health
            FROM site_health_snapshot
            WHERE (CAST(:companyId AS bigint) IS NULL OR company_id = :companyId)
              AND (CAST(:siteId AS bigint) IS NULL OR site_id = :siteId)
              AND snapshot_time >= :startUtc
            GROUP BY bucket_utc
            ORDER BY bucket_utc
            """, nativeQuery = true)
    List<Object[]> aggregateHourlyHealth(
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId,
            @Param("startUtc") java.time.Instant startUtc
    );
}