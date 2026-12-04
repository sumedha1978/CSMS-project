package com.cstech.cms.repository;

import com.cstech.cms.entity.OcppMessageLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OcppMessageLogRepository
        extends JpaRepository<OcppMessageLog, Long>, JpaSpecificationExecutor<OcppMessageLog> {

    List<OcppMessageLog> findByChargerIdOrderByCreatedAtDesc(String chargerId);
    List<OcppMessageLog> findByChargerIdAndCompanyIdOrderByCreatedAtDesc(String chargerId, Long companyId);

    List<OcppMessageLog> findByChargerIdAndSiteIdOrderByCreatedAtDesc(String chargerId, Long siteId);

    List<OcppMessageLog> findByChargerIdAndConnectorIdOrderByCreatedAtDesc(
            String chargerId,
            Integer connectorId
    );
    List<OcppMessageLog> findByChargerIdAndConnectorIdAndCompanyIdOrderByCreatedAtDesc(
            String chargerId,
            Integer connectorId,
            Long companyId
    );

    List<OcppMessageLog> findByTransactionIdOrderByCreatedAtDesc(Integer transactionId);
    List<OcppMessageLog> findByTransactionIdAndCompanyIdOrderByCreatedAtDesc(Integer transactionId, Long companyId);
}
