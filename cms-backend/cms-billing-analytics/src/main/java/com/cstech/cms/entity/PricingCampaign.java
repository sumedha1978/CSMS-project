package com.cstech.cms.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "pricing_campaign")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PricingCampaign {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "company_id", nullable = false)
    private Long companyId;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(name = "site_id")
    private Long siteId;

    @Column(name = "location_id")
    private Long locationId;

    @Column(name = "customer_id")
    private Long customerId;

    @Column(name = "membership_tier", length = 100)
    private String membershipTier;

    @Column(name = "percent_discount", precision = 5, scale = 2)
    private BigDecimal percentDiscount;

    @Column(name = "flat_discount_per_kwh", precision = 12, scale = 4)
    private BigDecimal flatDiscountPerKwh;

    @Column(name = "starts_at", nullable = false)
    private LocalDateTime startsAt;

    @Column(name = "ends_at")
    private LocalDateTime endsAt;

    @Column(nullable = false)
    private Boolean active;

    @Column(nullable = false)
    private Integer priority;
}
