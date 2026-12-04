package com.cstech.cms.entity;

import com.cstech.cms.enums.PeakPowerAction;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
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
@Table(name = "peak_power_policy", uniqueConstraints = {
                @UniqueConstraint(name = "uk_peak_power_site", columnNames = {"site_id"})
        },
        indexes = {
                @Index( name = "idx_peak_power_company", columnList = "company_id"),
                @Index( name = "idx_peak_power_site", columnList = "site_id"),
                @Index( name = "idx_peak_power_enabled", columnList = "enabled")
        }
)
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Filter( name = "tenantFilter", condition = "company_id = :tenantId")
@Filter( name = "siteFilter", condition = "site_id = :siteId")
public class PeakPowerPolicy {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column( name = "company_id", nullable = false)
    private Long companyId;

    @Column(name = "site_id",nullable = false)
    private Long siteId;

    /**
     * Maximum allowed site power in Watts.
     *
     * Example:
     * 500000 = 500 kW
     */
    @Column(name = "max_power_w", nullable = false, precision = 15, scale = 2)
    private BigDecimal maxPowerW;

    @Enumerated(EnumType.STRING)
    @Column(name = "action",nullable = false)
    private PeakPowerAction action;

    @Column(nullable = false)
    @Builder.Default
    private Boolean enabled = Boolean.TRUE;

    @Column(name = "created_at",nullable = false,updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();

        if (enabled == null) {
            enabled = Boolean.TRUE;
        }

        if (action == null) {
            action = PeakPowerAction.REJECT_NEW_SESSION;
        }
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}