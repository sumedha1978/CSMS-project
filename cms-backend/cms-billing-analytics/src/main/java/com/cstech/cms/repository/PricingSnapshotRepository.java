package com.cstech.cms.repository;

import com.cstech.cms.entity.PricingSnapshot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PricingSnapshotRepository extends JpaRepository<PricingSnapshot, Long> {
    Optional<PricingSnapshot> findByTransactionId(Integer transactionId);

    Optional<PricingSnapshot> findByTransactionIdAndCompanyId(Integer transactionId, Long companyId);
}
