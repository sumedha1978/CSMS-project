package com.cstech.cms.repository;

import com.cstech.cms.entity.ChargerAlertSummary;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChargerAlertSummaryRepository extends JpaRepository<ChargerAlertSummary, Object> {
    List<ChargerAlertSummary> findBySiteIdAndCompanyId(Long siteId, Long companyId);
    List<ChargerAlertSummary> findByCompanyId(Long companyId);
}
