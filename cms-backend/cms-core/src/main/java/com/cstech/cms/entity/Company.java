package com.cstech.cms.entity;

import com.cstech.cms.enums.CompanyStatus;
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
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;

@Entity
@Table(
        name = "company",
        indexes = {
                @Index(name = "idx_company_status", columnList = "status"),
                @Index(name = "idx_company_slug", columnList = "slug", unique = true)
        },
        uniqueConstraints = {
                @UniqueConstraint(name = "uq_company_uuid", columnNames = "uuid"),
                @UniqueConstraint(name = "uq_company_slug", columnNames = "slug")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Company {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "UUID cannot be blank")
    @Size(max = 100)
    @Column(nullable = false, updatable = false, length = 100)
    private String uuid;

    @NotBlank(message = "Company name is required")
    @Size(max = 255)
    @Column(nullable = false, length = 255)
    private String name;

    @NotBlank(message = "Slug is required")
    @Size(max = 100)
    @Pattern(regexp = "^[a-z0-9-]+$", message = "Slug must be lowercase alphanumeric with hyphens")
    @Column(nullable = false, unique = true, length = 100)
    private String slug;

    @NotNull(message = "Status is required")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private CompanyStatus status =  CompanyStatus.ACTIVE;

    @Email(message = "Invalid email format")
    @Size(max = 255)
    @Column(length = 255)
    private String email;

    @Pattern(regexp = "^[0-9+\\-() ]*$", message = "Invalid phone number format")
    @Size(max = 30)
    @Column(length = 30)
    private String phone;

    @Size(max = 255)
    @Column(length = 255)
    private String website;

    @Size(max = 100)
    @Column(length = 100)
    private String country;

    @Size(max = 100)
    @Column(length = 100)
    private String timezone;

    @Size(max = 1000)
    @Column(length = 1000)
    private String logoUrl;

    @Size(max = 2000)
    private String description;

    @Size(max = 500)
    private String address;

    @NotNull
    @Column(nullable = false)
    private Boolean deleted = false;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private Instant updatedAt;

    private Long createdBy;

    // Optional: lifecycle hook to auto-generate UUID if missing
    @PrePersist
    public void prePersist() {
        if (this.uuid == null || this.uuid.isBlank()) {
            this.uuid = java.util.UUID.randomUUID().toString();
        }
        if (this.deleted == null) {
            this.deleted = false;
        }
    }
}