package com.cstech.cms.entity;

import com.cstech.cms.enums.AlertSeverity;
import com.cstech.cms.enums.AlertType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import org.hibernate.annotations.Filter;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "alerts",
        indexes = {
                @Index(name = "idx_alert_company", columnList = "company_id"),
                @Index(name = "idx_alert_site", columnList = "site_id"),
                @Index(name = "idx_alert_charger", columnList = "charger_id"),
                @Index(name = "idx_alert_transaction", columnList = "transaction_id"),
                @Index(name = "idx_alert_resolved", columnList = "resolved")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Filter(name = "tenantFilter", condition = "company_id = :tenantId")
@Filter(name = "siteFilter", condition = "site_id = :siteId")
public class Alert {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "company_id", nullable = false)
    private Long companyId;

    @Column(name = "site_id")
    private Long siteId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AlertType type;          // TRANSACTION, CHARGER, CONNECTOR, SECURITY

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AlertSeverity severity;  // INFO, WARNING, CRITICAL

    @Column(nullable = false)
    private String chargerId;

    private Integer connectorId;     // nullable

    private Integer transactionId;   // nullable

    @Column(nullable = false)
    private String errorCode;

    @Column(length = 500)
    private String message;

    private boolean resolved = false;

    private LocalDateTime createdAt;

    private LocalDateTime resolvedAt;
    private String resolvedReason;
}
