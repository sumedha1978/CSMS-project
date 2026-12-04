package com.cstech.cms.entity;

import com.cstech.cms.enums.ChargerState;
import com.cstech.cms.enums.ConnectionStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import org.hibernate.annotations.Filter;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Table(
        indexes = {
                @Index(name = "idx_charger_company", columnList = "company_id"),
                @Index(name = "idx_charger_connection", columnList = "connectionStatus"),
                @Index(name = "idx_charger_state", columnList = "state"),
                @Index(name = "idx_charger_heartbeat", columnList = "lastHeartbeat"),
                @Index(name = "idx_charger_vendor", columnList = "vendor")
        }
)
@Builder(toBuilder = true)
@Filter(name = "tenantFilter", condition = "company_id = :tenantId AND enabled = true")
@Filter(name = "siteFilter", condition = "site_id = :siteId AND enabled = true")
public class Charger {
    @Id
    @NotBlank(message = "Charger ID is required")
    @Size(max = 100, message = "Charger ID must be <= 100 chars")
    private String id;

    @Column(name = "company_id", nullable = false)
    private Long companyId;

    @Column(name = "site_id")
    private Long siteId;

    @Size(max = 100, message = "Vendor must be <= 100 chars")
    private String vendor;

    @Size(max = 100, message = "Model must be <= 100 chars")
    private String model;

    @Size(max = 50, message = "Firmware version must be <= 50 chars")
    private String firmwareVersion;

    @Size(max = 100)
    private String chargerPointSerialNumber;

    @Size(max = 50)
    private String iccid;


    @Positive(message = "Capacity must be positive")
    @DecimalMax(value = "1000.0", message = "Capacity too large")
    private Double capacityKw;

    @NotNull(message = "Registered flag is required")
    @Column(nullable = false)
    private Boolean registered = false;

    @NotNull(message = "Enabled flag is required")
    @Column(nullable = false)
    private Boolean enabled = false;


    @Column(nullable = false, unique = true)
    private String authToken;

    private LocalDateTime lastHeartbeat;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ChargerState state = ChargerState.OFFLINE;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ConnectionStatus connectionStatus = ConnectionStatus.OFFLINE;

    @Column(nullable = false)
    private Boolean bootAccepted = false;

    // Null-safe boolean getter so callers can use charger.isEnabled()
    public boolean isEnabled() {
        return Boolean.TRUE.equals(this.enabled);
    }

}
