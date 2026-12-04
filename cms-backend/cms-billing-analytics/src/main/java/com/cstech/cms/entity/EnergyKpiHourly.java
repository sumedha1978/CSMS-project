package com.cstech.cms.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Immutable;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "energy_kpi_hourly")
@Immutable
@Getter
@NoArgsConstructor
public class EnergyKpiHourly {

    @Id
    private Long id;

    @Column(name = "bucket_timestamp")
    private Instant bucketTimestamp;

    @Column(name = "kpi_date")
    private LocalDate kpiDate;

    @Column(name = "company_id")
    private Long companyId;

    @Column(name = "site_id")
    private Long siteId;

    @Column(name = "charger_id")
    private String chargerId;

    @Column(name = "energy_consumed_kwh")
    private Double energyConsumedKwh;
}
