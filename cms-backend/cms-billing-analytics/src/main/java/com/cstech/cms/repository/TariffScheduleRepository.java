package com.cstech.cms.repository;

import com.cstech.cms.entity.TariffSchedule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TariffScheduleRepository extends JpaRepository<TariffSchedule, Long> {

    List<TariffSchedule> findBySiteIdAndEnabledTrueOrderByStartTimeAsc(Long siteId);

    List<TariffSchedule> findByCompanyId(Long companyId);

    Optional<TariffSchedule> findByIdAndCompanyId(Long id, Long companyId);
}
