package com.cstech.cms.repository;

import com.cstech.cms.entity.BillingRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BillingRepository extends JpaRepository<BillingRecord, Long>, JpaSpecificationExecutor<BillingRecord> {

    List<BillingRecord> findAllByCustomerId(Long customerId);
    List<BillingRecord> findAllByCustomerIdAndCompanyId(Long customerId, Long companyId);

    Optional<BillingRecord> findByTransactionId(Integer transactionId);
    Optional<BillingRecord> findByTransactionIdAndCompanyId(Integer transactionId, Long companyId);

    List<BillingRecord> findAllByCompanyId(Long companyId);
}
