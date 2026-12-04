package com.cstech.cms.repository;

import com.cstech.cms.entity.Charger;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ChargerRepository extends JpaRepository<Charger, String> {
    Optional<Charger> findByIdAndCompanyId(String id, Long companyId);
    Optional<Charger> findByIdAndCompanyIdAndSiteId(String id, Long companyId, Long siteId);
    Optional<Charger> findByIdAndSiteId(String id, Long siteId);
    java.util.List<Charger> findAllBySiteId(Long siteId);
}
