package com.cstech.cms.entity;

import com.cstech.cms.enums.CustomerStatus;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.OneToOne;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import jakarta.persistence.Column;
import org.hibernate.annotations.Filter;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Filter(name = "tenantFilter", condition = "company_id = :tenantId")
public class RfidTag {

    @Id
    private String idTag;   // e.g. RFID card number

    @Column(name = "company_id", nullable = false)
    private Long companyId;

    @OneToOne(optional = false) // Changed to OneToOne
    private Customer customer;

    @Enumerated(EnumType.STRING)
    private CustomerStatus status; // ACTIVE / INACTIVE


    private LocalDateTime validFrom;   // optional
    private LocalDateTime expiryDate;

}