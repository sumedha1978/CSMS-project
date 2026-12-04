package com.cstech.cms.entity;

import com.cstech.cms.enums.SiteOperatorType;
import com.cstech.cms.enums.SiteStatus;
import com.cstech.cms.enums.SiteType;
import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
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
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.Filter;


import java.time.Instant;

@Entity
@Table(
        name = "sites",
        indexes = {
                @Index(name = "idx_site_company", columnList = "company_id"),
                @Index(name = "idx_site_code_company", columnList = "site_code, company_id"),
                @Index(name = "idx_site_type",columnList = "site_type"),
                @Index(name = "idx_site_status", columnList = "status")
        },
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_site_code_company",columnNames = {"site_code", "company_id"})
        }
)
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Filter(name = "tenantFilter", condition = "company_id = :tenantId AND is_deleted = false")
@Filter(name = "siteFilter", condition = "id = :siteId")
public class Site {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Multi-tenant ownership
     */
    @Column(name = "company_id", nullable = false)
    private Long companyId;

    /**
     * Basic Information
     */
    @NotBlank(message = "Site name is required")
    @Column(name = "site_name", nullable = false, length = 100)
    private String siteName;

    @NotBlank(message = "Site code is required")
    @Pattern(
            regexp = "^[A-Z0-9_-]+$",
            message = "Site code can contain only uppercase letters, numbers, underscore and hyphen"
    )
    @Column(name = "site_code", nullable = false, length = 50)
    private String siteCode;

    @NotNull(message = "Site type is required")
    @Enumerated(EnumType.STRING)
    @Column(name = "site_type", nullable = false, length = 30)
    private SiteType siteType;

    @NotNull(message = "Operator type is required")
    @Enumerated(EnumType.STRING)
    @Column(name = "operator_type", nullable = false, length = 20)
    private SiteOperatorType operatorType;

    @NotNull(message = "Site status is required")
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    @Builder.Default
    private SiteStatus status = SiteStatus.ACTIVE;

    @Column(length = 500)
    private String description;

    /**
     * Primary Contact
     */
    @NotBlank(message = "Primary contact name is required")
    @Column(name = "primary_contact_name", nullable = false)
    private String primaryContactName;

    @NotBlank(message = "Primary email is required")
    @Email(message = "Invalid email address")
    @Column(name = "email_address", nullable = false)
    private String emailAddress;

    @NotBlank(message = "Phone number is required")
    @Pattern(
            regexp = "^[+]?[0-9]{10,15}$",
            message = "Invalid phone number"
    )
    @Column(name = "phone_number", nullable = false, length = 20)
    private String phoneNumber;

    @Pattern(
            regexp = "^[+]?[0-9]{10,15}$",
            message = "Invalid alternative contact number"
    )
    @Column(name = "alternative_contact", length = 20)
    private String alternativeContact;

    /**
     * Address
     */
    @Valid
    @Embedded
    private Address address;

    /**
     * Localization
     */
    @NotBlank(message = "Timezone is required")
    @Column(nullable = false, length = 50)
    private String timezone;

    @NotBlank(message = "Currency is required")
    @Pattern(
            regexp = "^[A-Z]{3}$",
            message = "Currency must be ISO 4217 code (e.g., INR, USD)"
    )
    @Column(nullable = false, length = 3)
    private String currency;

    /**
     * Audit Fields
     */
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at")
    private Instant updatedAt;

    @Column(name = "is_deleted", nullable = false)
    @Builder.Default
    private Boolean isDeleted = Boolean.FALSE;

    @Column(name = "deleted_at")
    private Instant deletedAt;

    @Column(name = "max_site_power_kw")
    private Double maxSitePowerKw;

    @PrePersist
    protected void onCreate() {
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }
}
