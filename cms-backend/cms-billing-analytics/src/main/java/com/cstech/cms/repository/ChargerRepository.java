package com.cstech.cms.repository;

import com.cstech.cms.entity.Charger;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

import com.cstech.cms.enums.ChargerState;

@Repository
public interface ChargerRepository extends JpaRepository<Charger, String>, JpaSpecificationExecutor<Charger> {
    Optional<Charger> findByIdAndCompanyId(String id, Long companyId);
    Optional<Charger> findByIdAndCompanyIdAndSiteId(String id, Long companyId, Long siteId);
    Optional<Charger> findByIdAndSiteId(String id, Long siteId);
    List<Charger> findAllBySiteId(Long siteId);
    List<Charger> findAllByCompanyIdAndSiteId(Long companyId, Long siteId);

    long countByState(ChargerState state);
    long countByCompanyId(Long companyId);
    long countByCompanyIdAndState(Long companyId, ChargerState state);
    long countBySiteId(Long siteId);

    @org.springframework.data.jpa.repository.Query("""
    SELECT COUNT(c.id)
    FROM Charger c
    WHERE (CAST(:companyId AS long) IS NULL OR c.companyId = :companyId)
    AND (CAST(:siteId AS long) IS NULL OR c.siteId = :siteId)
    """)
    long countChargersFiltered(
            @org.springframework.data.repository.query.Param("companyId") Long companyId,
            @org.springframework.data.repository.query.Param("siteId") Long siteId
    );

}
