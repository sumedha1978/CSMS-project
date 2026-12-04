package com.cstech.cms.repository;
import com.cstech.cms.entity.Customer;
import com.cstech.cms.enums.CustomerStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long>, JpaSpecificationExecutor<Customer> {
    Optional<Customer> findByEmail(String email);
    Optional<Customer> findByEmailAndCompanyId(String email, Long companyId);
    List<Customer> findAllByStatus(CustomerStatus status);
    List<Customer> findAllByStatusAndCompanyId(CustomerStatus status, Long companyId);
    Optional<Customer> findByIdAndStatus(Long id, CustomerStatus status);
    Optional<Customer> findByIdAndCompanyId(Long id, Long companyId);
    Optional<Customer> findByIdAndStatusAndCompanyId(Long id, CustomerStatus status, Long companyId);
}
