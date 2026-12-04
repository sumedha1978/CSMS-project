package com.cstech.cms.repository;

import com.cstech.cms.entity.Charger;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ChargerRepository extends JpaRepository<Charger, String> {
    boolean existsByIdAndCompanyId(String id, Long companyId);
    Optional<Charger> findByIdAndSiteId(String id, Long siteId);
    Optional<Charger> findByIdAndCompanyIdAndSiteId(String id, Long companyId, Long siteId);
}
