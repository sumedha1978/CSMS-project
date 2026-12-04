package com.cstech.cms.repository;

import com.cstech.cms.entity.PeakPowerPolicy;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PeakPowerPolicyRepository
        extends JpaRepository<PeakPowerPolicy, Long> {

    Optional<PeakPowerPolicy> findBySiteId(Long siteId);

    Optional<PeakPowerPolicy> findBySiteIdAndCompanyId(Long siteId, Long companyId);

    Optional<PeakPowerPolicy> findBySiteIdAndEnabledTrue(Long siteId);
}