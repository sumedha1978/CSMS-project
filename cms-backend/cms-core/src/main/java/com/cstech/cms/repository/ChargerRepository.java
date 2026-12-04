package com.cstech.cms.repository;

import com.cstech.cms.entity.Charger;
import com.cstech.cms.enums.ChargerState;
import com.cstech.cms.enums.ConnectionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ChargerRepository extends JpaRepository<Charger, String>, JpaSpecificationExecutor<Charger> {

    Optional<Charger> findByIdAndCompanyId(String id, Long companyId);

    Optional<Charger> findByIdAndCompanyIdAndSiteId(String id, Long companyId, Long siteId);

    Optional<Charger> findByIdAndSiteId(String id, Long siteId);

    boolean existsByIdAndCompanyId(String id, Long companyId);

    List<Charger> findAllByCompanyId(Long companyId);

    List<Charger> findByConnectionStatusAndLastHeartbeatBefore(
            ConnectionStatus connectionStatus,
            LocalDateTime time
    );

    List<Charger> findByEnabledTrue();

    long countByState(
            ChargerState state
    );

    long countByCompanyIdAndState(
            Long companyId,
            ChargerState state
    );

    long countBySiteIdAndState(
            Long siteId,
            ChargerState state
    );

    long countByCompanyIdAndSiteIdAndState(
            Long companyId,
            Long siteId,
            ChargerState state
    );

    long countByCompanyId(
            Long companyId
    );

    long countBySiteId(
            Long siteId
    );

    long countByCompanyIdAndSiteId(
            Long companyId,
            Long siteId
    );

    List<Charger> findAllBySiteId(
            Long siteId
    );

    List<Charger> findAllByCompanyIdAndSiteId(
            Long companyId,
            Long siteId
    );
}
