package com.cstech.cms.dto.reservation;

import com.cstech.cms.enums.ReservationStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Response containing reservation details")
public class ReservationResponse {
    @Schema(description = "Internal ID of the reservation record")
    private Long id;
    @Schema(description = "ID of the company")
    private Long companyId;
    @Schema(description = "ID of the customer who made the reservation")
    private Long customerId;
    @Schema(description = "ID of the site where the charger is located")
    private Long siteId;
    @Schema(description = "Name of the site")
    private String siteName;
    @Schema(description = "ID of the charger")
    private String chargerId;
    @Schema(description = "ID of the connector")
    private Integer connectorId;
    @Schema(description = "Identity tag used for the reservation")
    private String idTag;
    @Schema(description = "OCPP reservation ID assigned by the charger")
    private Integer reservationId;
    @Schema(description = "ID of the transaction if the reservation was fulfilled")
    private Integer transactionId;
    @Schema(description = "Expiry date and time of the reservation")
    private LocalDateTime expiryDate;
    @Schema(description = "Current status of the reservation")
    private ReservationStatus status;
    @Schema(description = "Timestamp when the reservation was created")
    private LocalDateTime createdAt;
    @Schema(description = "Timestamp when the reservation was completed")
    private LocalDateTime completedAt;
    @Schema(description = "Timestamp when the reservation was cancelled")
    private LocalDateTime cancelledAt;
    @Schema(description = "Reason for cancellation")
    private String cancelledReason;
}
