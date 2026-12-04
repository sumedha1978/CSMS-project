package com.cstech.cms.repository;

import com.cstech.cms.entity.ConnectorStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ConnectorStatusRepository extends JpaRepository<ConnectorStatus, Long>, JpaSpecificationExecutor<ConnectorStatus> {
    Optional<ConnectorStatus> findByChargerIdAndConnectorId(
            String chargerId,
            Integer connectorId
    );

    Optional<ConnectorStatus> findByChargerIdAndConnectorIdAndCompanyId(
            String chargerId,
            Integer connectorId,
            Long companyId
    );

    List<ConnectorStatus> findByChargerId(String chargerId);

    List<ConnectorStatus> findByChargerIdAndCompanyId(String chargerId, Long companyId);

    List<ConnectorStatus> findAllByCompanyId(Long companyId);

    List<ConnectorStatus> findAllByChargerIdIn(List<String> chargerIds);

    @org.springframework.data.jpa.repository.Query("""
    SELECT COUNT(cs.id)
    FROM ConnectorStatus cs
    WHERE (CAST(:companyId AS long) IS NULL OR cs.companyId = :companyId)
    AND (CAST(:siteId AS long) IS NULL OR cs.siteId = :siteId)
    """)
    long countConnectorsFiltered(
            @org.springframework.data.repository.query.Param("companyId") Long companyId,
            @org.springframework.data.repository.query.Param("siteId") Long siteId
    );


}
