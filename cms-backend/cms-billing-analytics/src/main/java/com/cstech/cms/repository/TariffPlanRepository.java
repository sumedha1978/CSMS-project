package com.cstech.cms.repository;

import com.cstech.cms.entity.TariffPlan;
import jdk.jfr.Registered;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TariffPlanRepository extends JpaRepository<TariffPlan, Long> {
    List<TariffPlan> findByCompanyIdOrderByCreatedAtDesc(Long companyId);

    Optional<TariffPlan> findByIdAndCompanyId(Long id, Long companyId);
}
