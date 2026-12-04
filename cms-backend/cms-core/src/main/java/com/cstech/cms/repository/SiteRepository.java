package com.cstech.cms.repository;

import com.cstech.cms.entity.Site;
import com.cstech.cms.enums.SiteOperatorType;
import com.cstech.cms.enums.SiteType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface SiteRepository extends
        JpaRepository<Site, Long>,
        JpaSpecificationExecutor<Site> {


    Optional<Site> findByIdAndCompanyIdAndIsDeletedFalse(
            Long siteId,
            Long companyId
    );


    Optional<Site> findBySiteCodeAndCompanyIdAndIsDeletedFalse(
            String siteCode,
            Long companyId
    );


    boolean existsBySiteCodeAndCompanyIdAndIsDeletedFalse(
            String siteCode,
            Long companyId
    );


    boolean existsBySiteCodeAndCompanyIdAndIdNotAndIsDeletedFalse(
            String siteCode,
            Long companyId,
            Long siteId
    );


    Page<Site> findAllByCompanyIdAndIsDeletedFalse(
            Long companyId,
            Pageable pageable
    );


    Page<Site> findByCompanyIdAndSiteNameContainingIgnoreCaseAndIsDeletedFalse(
            Long companyId,
            String siteName,
            Pageable pageable
    );


    Page<Site> findByCompanyIdAndSiteTypeAndIsDeletedFalse(
            Long companyId,
            SiteType siteType,
            Pageable pageable
    );


    Page<Site> findByCompanyIdAndOperatorTypeAndIsDeletedFalse(
            Long companyId,
            SiteOperatorType operatorType,
            Pageable pageable
    );

    Optional<Site> findByIdAndIsDeletedFalse(
            Long siteId
    );

    @Query("SELECT s.timezone FROM Site s WHERE s.id = :siteId")
    Optional<String> findTimezoneById(@Param("siteId") Long siteId);

    Optional<Site> findBySiteCodeAndIsDeletedFalse(
            String siteCode
    );

    long countByIsDeletedFalse();

    long countByCompanyIdAndIsDeletedFalse(
            Long companyId
    );

    List<Site> findAllByIsDeletedFalse();

    List<Site> findAllByCompanyIdAndIsDeletedFalse(
            Long companyId
    );


    @Query(value = """
    SELECT *
    FROM sites s
    WHERE s.is_deleted = false
    AND s.latitude IS NOT NULL
    AND s.longitude IS NOT NULL
    AND (
        6371 * acos(
            cos(radians(:lat))
            * cos(radians(s.latitude))
            * cos(radians(s.longitude) - radians(:lng))
            + sin(radians(:lat))
            * sin(radians(s.latitude))
        )
    ) <= :radius
    ORDER BY (
        6371 * acos(
            cos(radians(:lat))
            * cos(radians(s.latitude))
            * cos(radians(s.longitude) - radians(:lng))
            + sin(radians(:lat))
            * sin(radians(s.latitude))
        )
    )
    """, nativeQuery = true)
    List<Site> findNearestSites(
            @Param("lat") Double lat,
            @Param("lng") Double lng,
            @Param("radius") Double radius
    );


    @Query(value = """
    SELECT *
    FROM sites s
    WHERE s.company_id = :companyId
    AND s.is_deleted = false
    AND s.latitude IS NOT NULL
    AND s.longitude IS NOT NULL
    AND (
        6371 * acos(
            cos(radians(:lat))
            * cos(radians(s.latitude))
            * cos(radians(s.longitude) - radians(:lng))
            + sin(radians(:lat))
            * sin(radians(s.latitude))
        )
    ) <= :radius
    ORDER BY (
        6371 * acos(
            cos(radians(:lat))
            * cos(radians(s.latitude))
            * cos(radians(s.longitude) - radians(:lng))
            + sin(radians(:lat))
            * sin(radians(s.latitude))
        )
    )
    """, nativeQuery = true)
        List<Site> findNearestSitesByCompanyId(
                @Param("lat") Double lat,
                @Param("lng") Double lng,
                @Param("radius") Double radius,
                @Param("companyId") Long companyId
        );
}

