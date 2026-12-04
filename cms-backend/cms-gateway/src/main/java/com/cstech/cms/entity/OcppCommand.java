package com.cstech.cms.entity;

import com.cstech.cms.enums.CommandStatus;
import io.swagger.v3.oas.annotations.media.Schema;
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
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.Filter;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "ocpp_command",
        indexes = {
                @Index(name = "idx_ocpp_command_charger", columnList = "charger_id"),
                @Index(name = "idx_ocpp_command_status", columnList = "status"),
                @Index(name = "idx_ocpp_command_created_at", columnList = "created_at"),
                @Index(name = "idx_ocpp_command_uid", columnList = "uid", unique = true)
        }
)
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Filter(name = "tenantFilter", condition = "company_id = :tenantId")
@Filter(name = "siteFilter", condition = "site_id = :siteId")
@Schema(description = "Represents an OCPP command sent to a charging station")
public class OcppCommand {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "Internal database ID of the command record")
    private Long id;

    @Column(name = "company_id")
    @Schema(description = "ID of the company that owns the charger")
    private Long companyId;

    @Column(name = "site_id")
    @Schema(description = "ID of the site where the charger is located")
    private Long siteId;

    @Column(nullable = false, unique = true)
    @Schema(description = "Unique identifier (UUID) for the command")
    private String uid;

    @Column(name = "charger_id", nullable = false)
    @Schema(description = "ID of the charger the command was sent to")
    private String chargerId;

    @Column(name = "connector_id")
    @Schema(description = "ID of the connector (if applicable)")
    private Integer connectorId;

    @Column(name = "command_type", nullable = false)
    @Schema(description = "Type of OCPP command (e.g., RemoteStartTransaction, Reset)")
    private String commandType;

    @Column(name = "requested_by")
    @Schema(description = "ID of the user who requested the command")
    private Long requestedBy;

    @Column(name = "request_payload", columnDefinition = "TEXT")
    @Schema(description = "JSON payload of the request sent to the charger")
    private String requestPayload;

    @Column(name = "response_payload", columnDefinition = "TEXT")
    @Schema(description = "JSON payload of the response received from the charger")
    private String responsePayload;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Schema(description = "Current status of the command execution")
    private CommandStatus status;

    @Column(name = "error_message", columnDefinition = "TEXT")
    @Schema(description = "Error message if the command failed")
    private String errorMessage;

    @Column(name = "created_at", nullable = false)
    @Schema(description = "Timestamp when the command was created in the system")
    private LocalDateTime createdAt;

    @Column(name = "sent_at")
    @Schema(description = "Timestamp when the command was sent to the charger")
    private LocalDateTime sentAt;

    @Column(name = "completed_at")
    @Schema(description = "Timestamp when the command execution was completed")
    private LocalDateTime completedAt;

    @PrePersist
    public void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}