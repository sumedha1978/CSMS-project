package com.cstech.cms.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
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
        name = "site_health_snapshot",
        indexes = {
                @Index(
                        name = "idx_site_health_company",
                        columnList = "company_id"
                ),
                @Index(
                        name = "idx_site_health_site",
                        columnList = "site_id"
                ),
                @Index(
                        name = "idx_site_health_timestamp",
                        columnList = "snapshot_time"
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
public class SiteHealthSnapshot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Multi-tenant ownership
     */
    @Column(name = "company_id", nullable = false)
    private Long companyId;

    /**
     * Site reference
     */
    @Column(name = "site_id", nullable = false)
    private Long siteId;

    /**
     * Health metrics
     */
    @Column(name = "health_score", nullable = false)
    private Double healthScore;

    @Column(name = "uptime_percentage")
    private Double uptimePercentage;

    @Column(name = "occupancy_percentage")
    private Double occupancyPercentage;

    @Column(name = "available_chargers")
    private Long availableChargers;

    @Column(name = "occupied_chargers")
    private Long occupiedChargers;

    @Column(name = "faulted_chargers")
    private Long faultedChargers;

    @Column(name = "offline_chargers")
    private Long offlineChargers;

    /**
     * Snapshot timestamp
     */
    @Column(
            name = "snapshot_time",
            nullable = false,
            updatable = false
    )
    private Instant snapshotTime;

    @PrePersist
    protected void onCreate() {
        this.snapshotTime = Instant.now();
    }
}