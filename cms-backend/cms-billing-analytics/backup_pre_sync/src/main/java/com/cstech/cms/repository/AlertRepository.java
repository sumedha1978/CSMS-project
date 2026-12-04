package com.cstech.cms.repository;

import com.cstech.cms.dto.analytics.TopIssueResponse;
import com.cstech.cms.entity.Alert;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AlertRepository extends JpaRepository<Alert, Long>, JpaSpecificationExecutor<Alert> {

    List<Alert> findByChargerIdAndResolvedFalse(String chargerId);
    List<Alert> findByChargerIdAndResolvedFalseAndCompanyId(String chargerId, Long companyId);

    Optional<Alert> findByIdAndCompanyId(Long id, Long companyId);

    long countByCompanyIdAndResolvedFalse(Long companyId);
    long countByCompanyIdAndSiteIdAndResolvedFalse(Long companyId, Long siteId);

    long countBySiteIdAndCreatedAtAfterAndResolvedFalse(Long siteId, java.time.LocalDateTime createdAt);

    long countBySiteIdAndResolvedFalse(Long siteId);

    @Query("SELECT new com.cstech.cms.dto.analytics.TopIssueResponse(a.errorCode, COUNT(a), a.type, MAX(a.message), COUNT(DISTINCT a.siteId)) " +
            "FROM Alert a " +
            "WHERE (CAST(:companyId AS long) IS NULL OR a.companyId = :companyId) " +
            "AND (CAST(:siteId AS long) IS NULL OR a.siteId = :siteId) " +
            "AND a.siteId IS NOT NULL " +
            "AND a.resolved = false " +
            "AND (CAST(:start AS LocalDateTime) IS NULL OR a.createdAt >= :start) " +
            "AND (:search IS NULL OR LOWER(a.errorCode) LIKE :search OR LOWER(a.message) LIKE :search) " +
            "GROUP BY a.errorCode, a.type " +
            "ORDER BY COUNT(a) DESC")
    Page<TopIssueResponse> findTopIssues(
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId,
            @Param("start") java.time.LocalDateTime start,
            @Param("search") String search,
            Pageable pageable
    );
}
