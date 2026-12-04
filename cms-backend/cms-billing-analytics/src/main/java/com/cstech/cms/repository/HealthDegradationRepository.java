package com.cstech.cms.repository;

import com.cstech.cms.entity.HealthDegradation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HealthDegradationRepository
        extends JpaRepository<HealthDegradation, Long> {

    List<HealthDegradation>
    findBySiteIdOrderByCreatedAtDesc(
            Long siteId
    );

    List<HealthDegradation>
    findTop10ByOrderByCreatedAtDesc();

    List<HealthDegradation>
    findTop20ByOrderByCreatedAtDesc();

    List<HealthDegradation>
    findTop20ByCompanyIdOrderByCreatedAtDesc(
            Long companyId
    );
}