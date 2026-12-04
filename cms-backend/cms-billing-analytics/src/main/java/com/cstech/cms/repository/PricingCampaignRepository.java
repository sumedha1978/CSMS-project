package com.cstech.cms.repository;

import com.cstech.cms.entity.PricingCampaign;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.time.LocalDateTime;

@Repository
public interface PricingCampaignRepository extends JpaRepository<PricingCampaign, Long> {
    List<PricingCampaign> findByCompanyIdAndActiveTrue(Long companyId);

    @Query("""
            select c from PricingCampaign c
            where c.companyId = :companyId
            and c.active = true
            and c.startsAt <= :at
            and (c.endsAt is null or c.endsAt >= :at)
            and (c.siteId is null or c.siteId = :siteId)
            and (c.locationId is null or c.locationId = :locationId)
            and (c.customerId is null or c.customerId = :customerId)
            and (c.membershipTier is null or c.membershipTier = :membershipTier)
            order by
                case
                    when c.customerId is not null then 0
                    when c.membershipTier is not null then 1
                    when c.siteId is not null then 2
                    when c.locationId is not null then 3
                    else 4
                end,
                c.priority desc
            """)
    List<PricingCampaign> findEligible(
            @Param("companyId") Long companyId,
            @Param("siteId") Long siteId,
            @Param("locationId") Long locationId,
            @Param("customerId") Long customerId,
            @Param("membershipTier") String membershipTier,
            @Param("at") LocalDateTime at,
            Pageable pageable
    );
}
