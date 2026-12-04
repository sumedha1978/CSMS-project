package com.cstech.cms.repository;

import com.cstech.cms.entity.ChargingTransaction;
import com.cstech.cms.enums.TransactionState;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TransactionRepository
        extends JpaRepository<ChargingTransaction, Long>, JpaSpecificationExecutor<ChargingTransaction> {

    Optional<ChargingTransaction> findByTransactionId(Integer transactionId);
    Optional<ChargingTransaction> findByTransactionIdAndCompanyId(Integer transactionId, Long companyId);

    @Query("""
SELECT COALESCE(SUM(t.totalAmount), 0)
FROM ChargingTransaction t
WHERE t.totalAmount IS NOT NULL
""")
    BigDecimal getTotalRevenue();

    @Query("""
SELECT COALESCE(SUM(t.totalAmount), 0)
FROM ChargingTransaction t
WHERE t.companyId = :companyId
AND t.totalAmount IS NOT NULL
""")
    BigDecimal getTotalRevenueByCompanyId(
            @Param("companyId") Long companyId
    );

    @Query("""
SELECT COALESCE(SUM(t.totalAmount), 0)
FROM ChargingTransaction t
WHERE t.siteId = :siteId
AND t.totalAmount IS NOT NULL
""")
    BigDecimal getTotalRevenueBySiteId(
            @Param("siteId") Long siteId
    );

    @Query("""
SELECT COALESCE(SUM(t.totalAmount), 0)
FROM ChargingTransaction t
WHERE t.companyId = :companyId
AND t.siteId = :siteId
AND t.totalAmount IS NOT NULL
""")
    BigDecimal getTotalRevenueByCompanyIdAndSiteId(
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId
    );

    @Query("""
SELECT COALESCE(SUM(t.energyConsumedKwh), 0)
FROM ChargingTransaction t
WHERE t.energyConsumedKwh IS NOT NULL
""")
    Double getTotalEnergy();

    @Query("""
SELECT COALESCE(SUM(t.energyConsumedKwh), 0)
FROM ChargingTransaction t
WHERE t.companyId = :companyId
AND t.energyConsumedKwh IS NOT NULL
""")
    Double getTotalEnergyByCompanyId(
            @Param("companyId") Long companyId
    );

    @Query("""
SELECT COALESCE(SUM(t.energyConsumedKwh), 0)
FROM ChargingTransaction t
WHERE t.siteId = :siteId
AND t.energyConsumedKwh IS NOT NULL
""")
    Double getTotalEnergyBySiteId(
            @Param("siteId") Long siteId
    );

    @Query("""
SELECT COALESCE(SUM(t.energyConsumedKwh), 0)
FROM ChargingTransaction t
WHERE t.companyId = :companyId
AND t.siteId = :siteId
AND t.energyConsumedKwh IS NOT NULL
""")
    Double getTotalEnergyByCompanyIdAndSiteId(
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId
    );

    @Query("""
    SELECT COALESCE(SUM(t.totalAmount), 0)
    FROM ChargingTransaction t
    WHERE (CAST(:companyId AS long) IS NULL OR t.companyId = :companyId)
    AND (CAST(:siteId AS long) IS NULL OR t.siteId = :siteId)
    AND (CAST(:start AS LocalDateTime) IS NULL OR t.endTime >= :start)
    AND (CAST(:end AS LocalDateTime) IS NULL OR t.endTime < :end)
    AND t.totalAmount IS NOT NULL
    """)
    BigDecimal getTotalRevenueFiltered(
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end
    );

    @Query("""
    SELECT COALESCE(SUM(t.totalAmount), 0)
    FROM ChargingTransaction t
    WHERE (CAST(:companyId AS long) IS NULL OR t.companyId = :companyId)
    AND (CAST(:siteId AS long) IS NULL OR t.siteId = :siteId)
    AND (CAST(:start AS LocalDateTime) IS NULL OR t.endTime >= :start)
    AND t.totalAmount IS NOT NULL
    """)
    BigDecimal getTotalRevenueFiltered(
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId,
            @Param("start") LocalDateTime start
    );

    @Query("""
    SELECT COALESCE(SUM(t.energyConsumedKwh), 0)
    FROM ChargingTransaction t
    WHERE (CAST(:companyId AS long) IS NULL OR t.companyId = :companyId)
    AND (CAST(:siteId AS long) IS NULL OR t.siteId = :siteId)
    AND (CAST(:start AS LocalDateTime) IS NULL OR t.endTime >= :start)
    AND (CAST(:end AS LocalDateTime) IS NULL OR t.endTime < :end)
    AND t.energyConsumedKwh IS NOT NULL
    """)
    Double getTotalEnergyFiltered(
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end
    );

    @Query("""
    SELECT COALESCE(SUM(t.energyConsumedKwh), 0)
    FROM ChargingTransaction t
    WHERE (CAST(:companyId AS long) IS NULL OR t.companyId = :companyId)
    AND (CAST(:siteId AS long) IS NULL OR t.siteId = :siteId)
    AND (CAST(:start AS LocalDateTime) IS NULL OR t.endTime >= :start)
    AND t.energyConsumedKwh IS NOT NULL
    """)
    Double getTotalEnergyFiltered(
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId,
            @Param("start") LocalDateTime start
    );

    @Query("""
    SELECT COUNT(t.id)
    FROM ChargingTransaction t
    WHERE (CAST(:companyId AS long) IS NULL OR t.companyId = :companyId)
    AND (CAST(:siteId AS long) IS NULL OR t.siteId = :siteId)
    AND (CAST(:start AS LocalDateTime) IS NULL OR t.endTime >= :start)
    AND (CAST(:end AS LocalDateTime) IS NULL OR t.endTime < :end)
    """)
    long countTransactionsFiltered(
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end
    );

    @Query("""
    SELECT t.siteId,
           COALESCE(SUM(t.totalAmount), 0),
           COALESCE(SUM(t.energyConsumedKwh), 0),
           COUNT(t.id)
    FROM ChargingTransaction t
    WHERE (CAST(:companyId AS long) IS NULL OR t.companyId = :companyId)
    AND (CAST(:siteId AS long) IS NULL OR t.siteId = :siteId)
    AND (CAST(:start AS LocalDateTime) IS NULL OR t.endTime >= :start)
    AND (CAST(:end AS LocalDateTime) IS NULL OR t.endTime < :end)
    AND t.siteId IS NOT NULL
    GROUP BY t.siteId
    """)
    List<Object[]> aggregateSiteMetrics(
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end
    );

    @Query("""
    SELECT t.chargerId,
           COALESCE(SUM(t.totalAmount), 0),
           COALESCE(SUM(t.energyConsumedKwh), 0),
           COUNT(t.id)
    FROM ChargingTransaction t
    WHERE (CAST(:companyId AS long) IS NULL OR t.companyId = :companyId)
    AND (CAST(:siteId AS long) IS NULL OR t.siteId = :siteId)
    AND (CAST(:start AS LocalDateTime) IS NULL OR t.endTime >= :start)
    AND (CAST(:end AS LocalDateTime) IS NULL OR t.endTime < :end)
    AND t.chargerId IS NOT NULL
    GROUP BY t.chargerId
    """)
    List<Object[]> aggregateChargerMetrics(
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end
    );

    @Query("""
    SELECT t.chargerId,
           t.connectorId,
           COALESCE(SUM(t.totalAmount), 0),
           COALESCE(SUM(t.energyConsumedKwh), 0),
           COUNT(t.id)
    FROM ChargingTransaction t
    WHERE (CAST(:companyId AS long) IS NULL OR t.companyId = :companyId)
    AND (CAST(:siteId AS long) IS NULL OR t.siteId = :siteId)
    AND (CAST(:start AS LocalDateTime) IS NULL OR t.endTime >= :start)
    AND (CAST(:end AS LocalDateTime) IS NULL OR t.endTime < :end)
    AND t.chargerId IS NOT NULL
    AND t.connectorId IS NOT NULL
    GROUP BY t.chargerId, t.connectorId
    """)
    List<Object[]> aggregateConnectorMetrics(
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end
    );



    @Query(value = """
            SELECT CAST(timezone(:timezone, timezone('UTC', end_time)) AS date) AS bucket_date,
                   SUM(energy_consumed_kwh) AS energy_kwh
            FROM charging_transaction
            WHERE end_time >= :startUtc
              AND end_time < :endUtc
              AND energy_consumed_kwh > 0
            GROUP BY bucket_date
            ORDER BY bucket_date
            """, nativeQuery = true)
    List<Object[]> aggregateDailyEnergy(
            @Param("startUtc") LocalDateTime startUtc,
            @Param("endUtc") LocalDateTime endUtc,
            @Param("timezone") String timezone
    );

    @Query(value = """
            SELECT CAST(timezone(:timezone, timezone('UTC', end_time)) AS date) AS bucket_date,
                   SUM(energy_consumed_kwh) AS energy_kwh
            FROM charging_transaction
            WHERE company_id = :companyId
              AND end_time >= :startUtc
              AND end_time < :endUtc
              AND energy_consumed_kwh > 0
            GROUP BY bucket_date
            ORDER BY bucket_date
            """, nativeQuery = true)
    List<Object[]> aggregateDailyEnergyByCompanyId(
            @Param("companyId") Long companyId,
            @Param("startUtc") LocalDateTime startUtc,
            @Param("endUtc") LocalDateTime endUtc,
            @Param("timezone") String timezone
    );

    @Query(value = """
            SELECT CAST(timezone(:timezone, timezone('UTC', end_time)) AS date) AS bucket_date,
                   SUM(energy_consumed_kwh) AS energy_kwh
            FROM charging_transaction
            WHERE site_id = :siteId
              AND end_time >= :startUtc
              AND end_time < :endUtc
              AND energy_consumed_kwh > 0
            GROUP BY bucket_date
            ORDER BY bucket_date
            """, nativeQuery = true)
    List<Object[]> aggregateDailyEnergyBySiteId(
            @Param("siteId") Long siteId,
            @Param("startUtc") LocalDateTime startUtc,
            @Param("endUtc") LocalDateTime endUtc,
            @Param("timezone") String timezone
    );

    @Query(value = """
            SELECT CAST(timezone(:timezone, timezone('UTC', end_time)) AS date) AS bucket_date,
                   SUM(energy_consumed_kwh) AS energy_kwh
            FROM charging_transaction
            WHERE company_id = :companyId
              AND site_id = :siteId
              AND end_time >= :startUtc
              AND end_time < :endUtc
              AND energy_consumed_kwh > 0
            GROUP BY bucket_date
            ORDER BY bucket_date
            """, nativeQuery = true)
    List<Object[]> aggregateDailyEnergyByCompanyIdAndSiteId(
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId,
            @Param("startUtc") LocalDateTime startUtc,
            @Param("endUtc") LocalDateTime endUtc,
            @Param("timezone") String timezone
    );

    @Query(value = """
            SELECT to_char(date_trunc('hour', timezone(:timezone, timezone('UTC', end_time))) + interval '1 hour',
                           'YYYY-MM-DD"T"HH24:MI:SS') AS bucket_label,
                   SUM(energy_consumed_kwh) AS energy_kwh
            FROM charging_transaction
            WHERE end_time >= :startUtc
              AND end_time < :endUtc
              AND energy_consumed_kwh > 0
            GROUP BY bucket_label
            ORDER BY bucket_label
            """, nativeQuery = true)
    List<Object[]> aggregateHourlyEnergy(
            @Param("startUtc") LocalDateTime startUtc,
            @Param("endUtc") LocalDateTime endUtc,
            @Param("timezone") String timezone
    );

    @Query(value = """
            SELECT to_char(date_trunc('hour', timezone(:timezone, timezone('UTC', end_time))) + interval '1 hour',
                           'YYYY-MM-DD"T"HH24:MI:SS') AS bucket_label,
                   SUM(energy_consumed_kwh) AS energy_kwh
            FROM charging_transaction
            WHERE company_id = :companyId
              AND end_time >= :startUtc
              AND end_time < :endUtc
              AND energy_consumed_kwh > 0
            GROUP BY bucket_label
            ORDER BY bucket_label
            """, nativeQuery = true)
    List<Object[]> aggregateHourlyEnergyByCompanyId(
            @Param("companyId") Long companyId,
            @Param("startUtc") LocalDateTime startUtc,
            @Param("endUtc") LocalDateTime endUtc,
            @Param("timezone") String timezone
    );

    @Query(value = """
            SELECT to_char(date_trunc('hour', timezone(:timezone, timezone('UTC', end_time))) + interval '1 hour',
                           'YYYY-MM-DD"T"HH24:MI:SS') AS bucket_label,
                   SUM(energy_consumed_kwh) AS energy_kwh
            FROM charging_transaction
            WHERE site_id = :siteId
              AND end_time >= :startUtc
              AND end_time < :endUtc
              AND energy_consumed_kwh > 0
            GROUP BY bucket_label
            ORDER BY bucket_label
            """, nativeQuery = true)
    List<Object[]> aggregateHourlyEnergyBySiteId(
            @Param("siteId") Long siteId,
            @Param("startUtc") LocalDateTime startUtc,
            @Param("endUtc") LocalDateTime endUtc,
            @Param("timezone") String timezone
    );

    @Query(value = """
            SELECT to_char(date_trunc('hour', timezone(:timezone, timezone('UTC', end_time))) + interval '1 hour',
                           'YYYY-MM-DD"T"HH24:MI:SS') AS bucket_label,
                   SUM(energy_consumed_kwh) AS energy_kwh
            FROM charging_transaction
            WHERE company_id = :companyId
              AND site_id = :siteId
              AND end_time >= :startUtc
              AND end_time < :endUtc
              AND energy_consumed_kwh > 0
            GROUP BY bucket_label
            ORDER BY bucket_label
            """, nativeQuery = true)
    List<Object[]> aggregateHourlyEnergyByCompanyIdAndSiteId(
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId,
            @Param("startUtc") LocalDateTime startUtc,
            @Param("endUtc") LocalDateTime endUtc,
            @Param("timezone") String timezone
    );

    @Query(value = """
            SELECT date_trunc('day', end_time) AS bucket_utc,
                   COALESCE(SUM(total_amount), 0) AS revenue
            FROM charging_transaction
            WHERE (CAST(:companyId AS bigint) IS NULL OR company_id = :companyId)
              AND (CAST(:siteId AS bigint) IS NULL OR site_id = :siteId)
              AND end_time >= :startUtc
              AND end_time < :endUtc
            GROUP BY bucket_utc
            ORDER BY bucket_utc
            """, nativeQuery = true)
    List<Object[]> aggregateDailyRevenue(
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId,
            @Param("startUtc") LocalDateTime startUtc,
            @Param("endUtc") LocalDateTime endUtc
    );

    @Query(value = """
            SELECT date_trunc('hour', end_time) AS bucket_utc,
                   COALESCE(SUM(total_amount), 0) AS revenue
            FROM charging_transaction
            WHERE (CAST(:companyId AS bigint) IS NULL OR company_id = :companyId)
              AND (CAST(:siteId AS bigint) IS NULL OR site_id = :siteId)
              AND end_time >= :startUtc
              AND end_time < :endUtc
            GROUP BY bucket_utc
            ORDER BY bucket_utc
            """, nativeQuery = true)
    List<Object[]> aggregateHourlyRevenue(
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId,
            @Param("startUtc") LocalDateTime startUtc,
            @Param("endUtc") LocalDateTime endUtc
    );

    @Query("""
    SELECT t.siteId, SUM(t.totalAmount)
    FROM ChargingTransaction t
    WHERE (CAST(:companyId AS long) IS NULL OR t.companyId = :companyId)
    AND (CAST(:siteId AS long) IS NULL OR t.siteId = :siteId)
    AND (CAST(:start AS LocalDateTime) IS NULL OR t.endTime >= :start)
    GROUP BY t.siteId
    """)
    List<Object[]> getTotalRevenueBySiteGrouped(
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId,
            @Param("start") LocalDateTime start
    );

    long countByEndTimeIsNull();

    long countByCompanyIdAndEndTimeIsNull(Long companyId);

    @Query("""
SELECT COALESCE(SUM(t.totalAmount), 0)
FROM ChargingTransaction t, Charger c
WHERE t.chargerId = c.id
AND c.siteId = :siteId
AND t.totalAmount IS NOT NULL
""")
    BigDecimal getTotalRevenueBySiteIdJoin(@Param("siteId") Long siteId);

    @Query("""
SELECT COALESCE(SUM(t.energyConsumedKwh), 0)
FROM ChargingTransaction t, Charger c
WHERE t.chargerId = c.id
AND c.siteId = :siteId
AND t.energyConsumedKwh IS NOT NULL
""")
    Double getTotalEnergyBySiteIdJoin(@Param("siteId") Long siteId);

    @Query("""
SELECT COALESCE(SUM(t.totalAmount), 0)
FROM ChargingTransaction t, Charger c
WHERE t.chargerId = c.id
AND c.siteId = :siteId
AND t.endTime >= :start
AND t.endTime < :end
AND t.totalAmount IS NOT NULL
""")
    BigDecimal getTotalRevenueBySiteIdAndEndTimeAfter(
            @Param("siteId") Long siteId,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end
    );

    @Query("""
SELECT COALESCE(SUM(t.totalAmount), 0)
FROM ChargingTransaction t, Charger c
WHERE t.chargerId = c.id
AND c.siteId = :siteId
AND t.endTime >= :start
AND t.totalAmount IS NOT NULL
""")
    BigDecimal getTotalRevenueBySiteIdAndEndTimeAfter(
            @Param("siteId") Long siteId,
            @Param("start") LocalDateTime start
    );

    @Query("""
SELECT COALESCE(SUM(t.energyConsumedKwh), 0)
FROM ChargingTransaction t, Charger c
WHERE t.chargerId = c.id
AND c.siteId = :siteId
AND t.endTime >= :start
AND t.endTime < :end
AND t.energyConsumedKwh IS NOT NULL
""")
    Double getTotalEnergyBySiteIdAndEndTimeAfter(
            @Param("siteId") Long siteId,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end
    );

    @Query("""
SELECT COALESCE(SUM(t.energyConsumedKwh), 0)
FROM ChargingTransaction t, Charger c
WHERE t.chargerId = c.id
AND c.siteId = :siteId
AND t.endTime >= :start
AND t.energyConsumedKwh IS NOT NULL
""")
    Double getTotalEnergyBySiteIdAndEndTimeAfter(
            @Param("siteId") Long siteId,
            @Param("start") LocalDateTime start
    );

    long countByChargerIdInAndEndTimeIsNull(List<String> chargerIds);

    @Query("SELECT DISTINCT t.chargerId FROM ChargingTransaction t WHERE t.chargerId IN :chargerIds AND t.endTime IS NULL")
    List<String> findActiveChargerIdsByChargerIdIn(@Param("chargerIds") List<String> chargerIds);
}
