package com.cstech.cms.repository;

import com.cstech.cms.entity.Company;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CompanyRepository extends JpaRepository<Company, Long> {

    Optional<Company> findByIdAndDeletedFalse(Long id);

    List<Company> findAllByDeletedFalse();

    boolean existsBySlug(String slug);
}
