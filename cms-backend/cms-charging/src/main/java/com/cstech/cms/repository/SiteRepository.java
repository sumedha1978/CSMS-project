package com.cstech.cms.repository;

import com.cstech.cms.entity.Site;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SiteRepository extends JpaRepository<Site, Long> {
    java.util.Optional<Site> findByIdAndCompanyId(Long id, Long companyId);
}
