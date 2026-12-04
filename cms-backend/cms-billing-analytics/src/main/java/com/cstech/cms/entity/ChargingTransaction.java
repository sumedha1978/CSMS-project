package com.cstech.cms.entity;

import com.cstech.cms.enums.TransactionState;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.Filter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "charging_transaction")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Filter(name = "tenantFilter", condition = "company_id = :tenantId")
@Filter(name = "siteFilter", condition = "site_id = :siteId")
public class ChargingTransaction {

    @Id
    private Long id;

    @Column(name = "company_id", nullable = false)
    private Long companyId;

    @Column(name = "site_id")
    private Long siteId;

    @Column(name = "charger_id")
    private String chargerId;

    @Column(name = "connector_id")
    private Integer connectorId;

    @Column(name = "transaction_id")
    private Integer transactionId;

    @Column(name = "customer_id")
    private Long customerId;

    @Column(name = "customer_name")
    private String customerName;

    @Column(name = "meter_start")
    private Integer meterStart;

    @Column(name = "meter_stop")
    private Integer meterStop;

    @Column(name = "start_time")
    private LocalDateTime startTime;

    @Column(name = "end_time")
    private LocalDateTime endTime;

    @Column(name = "energy_consumed_kwh")
    private Double energyConsumedKwh;

    @Column(name = "stop_reason")
    private String stopReason;

    @Column(name = "total_amount", precision = 12, scale = 2)
    private BigDecimal totalAmount;

    @Column(name = "pricing_snapshot_id")
    private Long pricingSnapshotId;

    @Column(name = "frozen_rate_per_kwh", precision = 12, scale = 4)
    private BigDecimal frozenRatePerKwh;

    @Column(name = "pricing_currency", length = 3)
    private String pricingCurrency;

    @Enumerated(EnumType.STRING)
    @Column(name = "state")
    private TransactionState state;
}
