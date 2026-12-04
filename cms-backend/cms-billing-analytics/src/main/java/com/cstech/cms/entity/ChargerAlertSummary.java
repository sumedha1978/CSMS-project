package com.cstech.cms.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Immutable;

import java.io.Serializable;
import java.time.LocalDateTime;

@Entity
@Table(name = "charger_alert_summary")
@Immutable
@Getter
@NoArgsConstructor
@AllArgsConstructor
@IdClass(ChargerAlertSummaryId.class)
public class ChargerAlertSummary {

    @Id
    private LocalDateTime bucket;

    @Id
    @Column(name = "site_id")
    private Long siteId;

    @Id
    @Column(name = "charger_id")
    private String chargerId;

    @Column(name = "company_id")
    private Long companyId;

    @Column(name = "critical_count")
    private Long criticalCount;

    @Column(name = "warning_count")
    private Long warningCount;

    @Column(name = "resolved_count")
    private Long resolvedCount;

    @Column(name = "active_count")
    private Long activeCount;
}

/**
 * Composite ID class for ChargerAlertSummary view
 */
class ChargerAlertSummaryId implements Serializable {
    private LocalDateTime bucket;
    private Long siteId;
    private String chargerId;
}
