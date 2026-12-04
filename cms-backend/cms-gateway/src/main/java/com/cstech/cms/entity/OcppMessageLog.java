package com.cstech.cms.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import org.hibernate.annotations.Filter;

import java.time.LocalDateTime;

@Entity
@Table(name = "ocpp_message_log")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Filter(name = "tenantFilter", condition = "company_id = :tenantId")
@Filter(name = "siteFilter", condition = "site_id = :siteId")
public class OcppMessageLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "company_id", nullable = false)
    private Long companyId;

    @Column(name = "site_id")
    private Long siteId;

    private String chargerId;

    private Integer connectorId;

    private Integer transactionId;

    private String messageType;

    private String direction;

    @Column(columnDefinition = "TEXT")
    private String requestPayload;

    @Column(columnDefinition = "TEXT")
    private String responsePayload;

    private LocalDateTime createdAt = LocalDateTime.now();
}
