package com.cstech.cms.entity;

import com.cstech.cms.enums.SiteOperatorType;
import com.cstech.cms.enums.SiteStatus;
import com.cstech.cms.enums.SiteType;
import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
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

import java.time.Instant;

@Entity
@Table(name = "site")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Site {

    @Id
    private Long id;

    @Column(name = "company_id")
    private Long companyId;

    @Column(name = "site_name")
    private String siteName;

    @Column(name = "site_code")
    private String siteCode;

    @Enumerated(EnumType.STRING)
    @Column(name = "site_type")
    private SiteType siteType;

    @Enumerated(EnumType.STRING)
    @Column(name = "operator_type")
    private SiteOperatorType operatorType;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private SiteStatus status = SiteStatus.ACTIVE;

    @Column(name = "is_deleted")
    @Builder.Default
    private Boolean isDeleted = Boolean.FALSE;

    @Column(name = "created_at")
    private Instant createdAt;

    @Column(name = "updated_at")
    private Instant updatedAt;

    @Embedded
    private Address address;

    @Column(length = 50)
    private String timezone;

    @Column(name = "location_id")
    private Long locationId;
}
