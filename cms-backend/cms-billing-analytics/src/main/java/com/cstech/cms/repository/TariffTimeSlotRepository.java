package com.cstech.cms.repository;

import com.cstech.cms.entity.TariffTimeSlot;
import com.cstech.cms.enums.DayType;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TariffTimeSlotRepository extends JpaRepository<TariffTimeSlot, Long> {
    List<TariffTimeSlot> findByTariffPlanIdAndEnabledTrueOrderByPriorityDescIdDesc(Long tariffPlanId);

    List<TariffTimeSlot> findByTariffPlanId(Long tariffPlanId);

    List<TariffTimeSlot> findByTariffPlanIdAndIdNotOrderByPriorityDescIdDesc(Long tariffPlanId, Long id);

    @Query("""
            select t from TariffTimeSlot t
            where t.tariffPlan.id = :planId
            and t.enabled = true
            and (t.dayType = :allDayType or t.dayType = :dayType)
            and (
                t.startTime = t.endTime
                or (t.startTime < t.endTime and :time >= t.startTime and :time < t.endTime)
                or (t.startTime > t.endTime and (:time >= t.startTime or :time < t.endTime))
            )
            order by t.priority desc, t.id desc
            """)
    List<TariffTimeSlot> findEligible(
            @Param("planId") Long planId,
            @Param("allDayType") DayType allDayType,
            @Param("dayType") DayType dayType,
            @Param("time") java.time.LocalTime time,
            Pageable pageable
    );

    Optional<TariffTimeSlot> findByIdAndTariffPlanCompanyId(Long id, Long companyId);

    @Query("""
select count(t) > 0
from TariffTimeSlot t
where t.tariffPlan.id = :planId
and t.dayType = :dayType
and (:excludeId is null or t.id <> :excludeId)
and t.enabled = true
""")
    boolean existsConflictingTimeSlot(
            Long planId,
            DayType dayType,
            Long excludeId);

}
