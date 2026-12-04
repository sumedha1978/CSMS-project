package com.cstech.cms.repository;

import com.cstech.cms.entity.MeterValue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface MeterValueRepository extends JpaRepository<MeterValue, Long> {

    List<MeterValue> findAllByOrderByTimestampDesc();
    List<MeterValue> findAllByCompanyIdOrderByTimestampDesc(Long companyId);
    List<MeterValue> findAllBySiteIdOrderByTimestampDesc(Long siteId);
    List<MeterValue> findAllBySiteIdAndCompanyIdOrderByTimestampDesc(Long siteId, Long companyId);

    List<MeterValue> findByTransactionIdOrderByTimestampAsc(Integer transactionId);
    List<MeterValue> findByTransactionIdAndCompanyIdOrderByTimestampAsc(Integer transactionId, Long companyId);

    List<MeterValue> findByChargerIdAndConnectorIdAndTransactionIdOrderByTimestampAsc(
            String chargerId,
            Integer connectorId,
            Integer transactionId
    );
    List<MeterValue> findByChargerIdAndConnectorIdAndTransactionIdAndCompanyIdOrderByTimestampAsc(
            String chargerId,
            Integer connectorId,
            Integer transactionId,
            Long companyId
    );

    List<MeterValue> findByChargerIdAndCompanyIdOrderByTimestampDesc(String chargerId, Long companyId);

    List<MeterValue> findByChargerIdAndSiteIdOrderByTimestampDesc(String chargerId, Long siteId);

    @Query("""
    SELECT m.energyWh
    FROM MeterValue m
    WHERE m.transactionId = :txId
    AND (CAST(:companyId AS long) IS NULL OR m.companyId = :companyId)
    AND m.energyWh IS NOT NULL
    ORDER BY m.timestamp DESC
    LIMIT 1
    """)
    BigDecimal findLastEnergy(@Param("txId") Integer txId, @Param("companyId") Long companyId);

    default BigDecimal findLastEnergy(Integer txId) {
        return findLastEnergy(txId, null);
    }


    @Query("""
    SELECT m.energyWh
    FROM MeterValue m
    WHERE m.transactionId = :txId
    AND (CAST(:companyId AS long) IS NULL OR m.companyId = :companyId)
    AND m.energyWh IS NOT NULL
    ORDER BY m.timestamp ASC
    """)
    List<BigDecimal> findAllEnergy(@Param("txId") Integer txId, @Param("companyId") Long companyId);

    default List<BigDecimal> findAllEnergy(Integer txId) {
        return findAllEnergy(txId, null);
    }

    @Query("""
SELECT COALESCE(SUM(m.powerW), 0)
FROM MeterValue m
WHERE m.siteId = :siteId
AND EXISTS (
    SELECT 1 FROM ChargingTransaction t
    WHERE t.transactionId = m.transactionId
    AND t.state = com.cstech.cms.enums.TransactionState.ACTIVE
)
AND m.timestamp = (
    SELECT MAX(mv.timestamp)
    FROM MeterValue mv
    WHERE mv.transactionId = m.transactionId
)
""")
    BigDecimal calculateCurrentSiteLoad(
            @Param("siteId") Long siteId
    );
}
