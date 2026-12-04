package com.cstech.cms.entity;

import jakarta.persistence.Column;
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
import com.cstech.cms.enums.ChargerState;

@Entity
@Table(name = "charger")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Charger {
    @Id
    @Column(name = "charger_id")
    private String id;

    @Column(name = "company_id")
    private Long companyId;

    @Column(name = "site_id")
    private Long siteId;

    @Column(name = "capacity_kw")
    private Double capacityKw;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private ChargerState state = ChargerState.OFFLINE;
}
