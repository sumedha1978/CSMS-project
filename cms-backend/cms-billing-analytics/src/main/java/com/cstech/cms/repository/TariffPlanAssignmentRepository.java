package com.cstech.cms.repository;

import com.cstech.cms.entity.TariffPlanAssignment;
import com.cstech.cms.enums.PricingScope;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TariffPlanAssignmentRepository extends JpaRepository<TariffPlanAssignment, Long> {
    @Query("select a from TariffPlanAssignment a join fetch a.tariffPlan p where a.companyId=:companyId and a.scope=:scope and ((:scopeId is null and a.scopeId is null) or a.scopeId=:scopeId) and a.active=true and a.effectiveFrom<=:at and (a.effectiveTo is null or a.effectiveTo>=:at) and p.active=true and p.effectiveFrom<=:at and (p.effectiveTo is null or p.effectiveTo>=:at) order by a.priority desc, a.id desc")
    List<TariffPlanAssignment> findApplicable(@Param("companyId") Long companyId, @Param("scope") PricingScope scope, @Param("scopeId") Long scopeId, @Param("at") LocalDateTime at, Pageable pageable);

    Optional<TariffPlanAssignment> findByIdAndCompanyId(Long id, Long companyId);

    List<TariffPlanAssignment> findByTariffPlanIdAndCompanyId(Long tariffPlanId, Long companyId);

    @Query("""
select count(a) > 0
from TariffPlanAssignment a
where a.companyId = :companyId
and a.scope = :scope
and (
      (:scopeId is null and a.scopeId is null)
      or a.scopeId = :scopeId
)
and a.active = true
and (:excludeId is null or a.id <> :excludeId)
and (
    a.effectiveTo is null
    or :effectiveFrom <= a.effectiveTo
)
and (
    :effectiveTo is null
    or a.effectiveFrom <= :effectiveTo
)
""")
    boolean existsOverlappingAssignment(
            Long companyId,
            PricingScope scope,
            Long scopeId,
            LocalDateTime effectiveFrom,
            LocalDateTime effectiveTo,
            Long excludeId
    );

    @Query("""
select count(a) > 0
from TariffPlanAssignment a
where a.companyId = :companyId
and a.scope = :scope
and (
      (:scopeId is null and a.scopeId is null)
      or a.scopeId = :scopeId
)
and a.active = true
and (:excludeId is null or a.id <> :excludeId)
and (
    a.effectiveTo is null
    or :effectiveFrom <= a.effectiveTo
)
""")
    boolean existsOverlappingAssignmentOpenEnded(
            Long companyId,
            PricingScope scope,
            Long scopeId,
            LocalDateTime effectiveFrom,
            Long excludeId
    );
}
