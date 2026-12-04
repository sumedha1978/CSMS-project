package com.cstech.cms.entity;

import com.cstech.cms.enums.BillingStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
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

import org.hibernate.annotations.Filter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "billing_records",
        uniqueConstraints = @UniqueConstraint(
                name = "billing_tx_unique",
                columnNames = {"transaction_id"}
        )
)
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Filter(name = "tenantFilter", condition = "company_id = :tenantId")
@Filter(name = "siteFilter", condition = "site_id = :siteId")
public class BillingRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "company_id", nullable = false)
    private Long companyId;

    @Column(name = "pricing_snapshot_id")
    private Long pricingSnapshotId;

    @Column(name = "site_id")
    private Long siteId;

    @Column(name = "transaction_id")
    private Integer transactionId;

    @Column(name = "tariff_plan_version")
    private Integer tariffPlanVersion;

    @Column(name = "pricing_source", length = 50)
    private String pricingSource;

    @Column(name = "base_rate_per_kwh", precision = 12, scale = 4)
    private BigDecimal baseRatePerKwh;

    @Column(precision = 12, scale = 4)
    private BigDecimal energyKwh;

    @Column(precision = 12, scale = 4)
    private BigDecimal ratePerKwh;

    @Column(name = "subtotal_amount", precision = 12, scale = 2)
    private BigDecimal subtotalAmount;

    @Column(name = "tax_amount", precision = 12, scale = 2)
    private BigDecimal taxAmount;

    @Column(name = "final_rate_per_kwh", precision = 12, scale = 4)
    private BigDecimal finalRatePerKwh;

    @Column(precision = 12, scale = 2)
    private BigDecimal totalAmount;

    private LocalDateTime billedAt;

    @Column(name = "customer_id")
    private Long customerId;

    @com.fasterxml.jackson.annotation.JsonIgnore
    @jakarta.persistence.ManyToOne(fetch = jakarta.persistence.FetchType.LAZY)
    @jakarta.persistence.JoinColumn(name = "customer_id", insertable = false, updatable = false)
    private Customer customer;

    @Enumerated(EnumType.STRING)
    private BillingStatus status;

    @Column(length = 10)
    private String currency;
}
