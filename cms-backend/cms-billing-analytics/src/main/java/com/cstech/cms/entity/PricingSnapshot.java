package com.cstech.cms.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "pricing_snapshot", uniqueConstraints = @UniqueConstraint(name = "uk_pricing_snapshot_transaction", columnNames = "transaction_id"))
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PricingSnapshot {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "company_id", nullable = false)
    private Long companyId;

    @Column(name = "transaction_id", nullable = false)
    private Integer transactionId;

    @Column(name = "site_id")
    private Long siteId;

    @Column(name = "location_id")
    private Long locationId;

    @Column(name = "plan_name", length = 100)
    private String planName;

    @Column(name = "assignment_scope", length = 20)
    private String assignmentScope;

    @Column(name = "assignment_scope_id")
    private Long assignmentScopeId;

    @Column(name = "site_timezone", length = 50)
    private String siteTimezone;

    @Column(name = "session_start")
    private LocalDateTime sessionStart;

    @Column(name = "tariff_plan_id")
    private Long tariffPlanId;

    @Column(name = "tariff_plan_version")
    private Integer tariffPlanVersion;

    @Column(name = "time_slot_id")
    private Long timeSlotId;

    @Column(name = "surge_rule_id")
    private Long surgeRuleId;

    @Column(name = "campaign_id")
    private Long campaignId;

    @Column(name = "final_rate_per_kwh", nullable = false, precision = 12, scale = 4)
    private BigDecimal finalRatePerKwh;

    @Column(nullable = false, length = 3)
    private String currency;

    @Column(name = "pricing_source", nullable = false, length = 30)
    private String pricingSource;

    @Column(name = "frozen_at", nullable = false)
    private LocalDateTime frozenAt;

    @Column(name = "calculation_version", nullable = false)
    private Integer calculationVersion;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "pricing_breakdown", columnDefinition = "jsonb")
    private String pricingBreakdown;
}
