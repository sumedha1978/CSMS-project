package com.cstech.cms.repository;

import com.cstech.cms.entity.SurgePricingRule;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface SurgePricingRuleRepository extends JpaRepository<SurgePricingRule, Long> {
    List<SurgePricingRule> findByTariffPlanIdAndCompanyIdAndEnabledTrue(Long planId, Long companyId);

    List<SurgePricingRule> findByTariffPlanIdAndCompanyId(Long tariffPlanId, Long companyId);

    @Query("""
            select s from SurgePricingRule s
            where s.tariffPlan.id = :tariffPlanId
            and s.companyId = :companyId
            and s.enabled = true
            and (s.minUtilizationPercent is null or (:utilizationPercent is not null and :utilizationPercent >= s.minUtilizationPercent))
            and (s.minActiveSessions is null or (:activeSessions is not null and :activeSessions >= s.minActiveSessions))
            order by s.multiplier desc
            """)
    List<SurgePricingRule> findEligible(
            @Param("tariffPlanId") Long tariffPlanId,
            @Param("companyId") Long companyId,
            @Param("utilizationPercent") BigDecimal utilizationPercent,
            @Param("activeSessions") Integer activeSessions,
            Pageable pageable
    );

    boolean existsByTariffPlanIdAndCompanyIdAndMinUtilizationPercentAndMinActiveSessions(
            Long tariffPlanId,
            Long companyId,
            BigDecimal minUtilizationPercent,
            Integer minActiveSessions
    );
}
