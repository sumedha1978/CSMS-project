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

}
