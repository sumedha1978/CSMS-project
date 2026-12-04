package com.cstech.cms.repository;

import com.cstech.cms.entity.RfidTag;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RfidTagRepository extends JpaRepository<RfidTag, String> {
   Optional<RfidTag> findByIdTagAndCompanyId(String idTag, Long companyId);
   Optional<RfidTag> findByCustomerId(Long customerId);
}