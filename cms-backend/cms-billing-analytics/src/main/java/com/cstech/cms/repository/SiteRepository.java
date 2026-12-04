package com.cstech.cms.repository;

import com.cstech.cms.entity.Site;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface SiteRepository extends JpaRepository<Site, Long>, JpaSpecificationExecutor<Site> {

    Optional<Site> findByIdAndCompanyId(Long id, Long companyId);

    @Query("SELECT s.timezone FROM Site s WHERE s.id = :siteId")
    Optional<String> findTimezoneById(@Param("siteId") Long siteId);

    long countByIsDeletedFalse();

    long countByCompanyIdAndIsDeletedFalse(@Param("companyId") Long companyId);

    List<Site> findAllByIsDeletedFalse();

    List<Site> findAllByCompanyIdAndIsDeletedFalse(@Param("companyId") Long companyId);

    Optional<Site> findByIdAndCompanyIdAndIsDeletedFalse(@Param("id") Long id, @Param("companyId") Long companyId);

    Optional<Site> findByIdAndIsDeletedFalse(Long id);

    @Query("""
    SELECT COUNT(s.id)
    FROM Site s
    WHERE (CAST(:companyId AS long) IS NULL OR s.companyId = :companyId)
    AND (CAST(:siteId AS long) IS NULL OR s.id = :siteId)
    AND s.isDeleted = false
    """)
    long countSitesFiltered(
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId
    );

}
