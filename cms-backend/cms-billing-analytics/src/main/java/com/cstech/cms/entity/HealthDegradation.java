package com.cstech.cms.entity;

import com.cstech.cms.enums.HealthDegradationReason;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.Filter;

import java.time.Instant;

@Entity
@Table(
        name = "health_degradation",
        indexes = {
                @Index(
                        name = "idx_health_degradation_company",
                        columnList = "company_id"
                ),
                @Index(
                        name = "idx_health_degradation_site",
                        columnList = "site_id"
                ),
                @Index(
                        name = "idx_health_degradation_time",
                        columnList = "created_at"
                )
        }
)
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Filter(
        name = "tenantFilter",
        condition = "company_id = :tenantId"
)
@Filter(
        name = "siteFilter",
        condition = "site_id = :siteId"
)
public class HealthDegradation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "company_id", nullable = false)
    private Long companyId;

    @Column(name = "site_id", nullable = false)
    private Long siteId;

    @Column(name = "previous_health_score")
    private Double previousHealthScore;

    @Column(name = "current_health_score")
    private Double currentHealthScore;

    @Column(name = "health_drop_percentage")
    private Double healthDropPercentage;

    @Enumerated(EnumType.STRING)
    @Column(name = "reason", nullable = false)
    private HealthDegradationReason reason;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = Instant.now();
    }
}