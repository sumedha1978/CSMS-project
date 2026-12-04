package com.cstech.cms.repository;

import com.cstech.cms.entity.Tariff;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TariffRepository extends JpaRepository<Tariff, Long> {

    Optional<Tariff> findFirstByCompanyIdAndActiveTrueOrderByCreatedAtDesc(Long companyId);

    @Modifying
    @Query("UPDATE Tariff t SET t.active = false WHERE t.active = true AND t.companyId = :companyId")
    void deactivateAllActiveTariffsByCompanyId(Long companyId);
}
