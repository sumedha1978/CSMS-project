package com.cstech.cms.entity;

import com.cstech.cms.enums.ConnectorOperationalStatus;
import com.cstech.cms.enums.ConnectorType;
import com.cstech.cms.ocpp.error.OcppErrorCode;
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
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.Builder;

import org.hibernate.annotations.Filter;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "connector_status",
        uniqueConstraints = @UniqueConstraint(
                name = "connector_unique",
                columnNames = {"charger_id", "connector_id"}
        )
)

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder(toBuilder = true)
@Filter(name = "tenantFilter", condition = "company_id = :tenantId")
@Filter(name = "siteFilter", condition = "site_id = :siteId")
public class ConnectorStatus {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "company_id", nullable = false)
    private Long companyId;

    @Column(name = "site_id")
    private Long siteId;

    @Column(name = "charger_id", nullable = false)
    private String chargerId;

    @Column(name = "connector_id", nullable = false)
    private Integer connectorId;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private ConnectorOperationalStatus status;

    @Enumerated(EnumType.STRING)
    @Column(name = "error_code", nullable = false)
    private OcppErrorCode errorCode;

    @Column(name = "vendor_error_code")
    private String vendorErrorCode;

    @Column(name = "last_status_update")
    private LocalDateTime lastStatusUpdate;

    @Enumerated(EnumType.STRING)
    @Column(name = "connector_type")
    private ConnectorType connectorType = ConnectorType.CCS1;
}

