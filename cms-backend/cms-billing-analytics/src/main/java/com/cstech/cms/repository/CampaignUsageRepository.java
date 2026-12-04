package com.cstech.cms.repository;

import com.cstech.cms.entity.CampaignUsage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CampaignUsageRepository extends JpaRepository<CampaignUsage, Long> {
    boolean existsByCompanyIdAndTransactionId(Long companyId, Integer transactionId);
}
