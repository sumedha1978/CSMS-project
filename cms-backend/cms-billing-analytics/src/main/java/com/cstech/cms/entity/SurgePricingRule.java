package com.cstech.cms.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "surge_pricing_rule")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SurgePricingRule {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "company_id", nullable = false)
    private Long companyId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tariff_plan_id")
    private TariffPlan tariffPlan;

    @Column(name = "min_utilization_percent", precision = 5, scale = 2)
    private BigDecimal minUtilizationPercent;

    @Column(name = "min_active_sessions")
    private Integer minActiveSessions;

    @Column(nullable = false, precision = 8, scale = 4)
    private BigDecimal multiplier;

    @Column(nullable = false)
    private Boolean enabled;
}
