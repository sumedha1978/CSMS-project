package com.cstech.cms.dto.reservation;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Schema(description = "Request to create a new reservation")
public class ReservationCreateRequest {

    @Schema(description = "ID of the charger to reserve", example = "CHR-001")
    @NotBlank(message = "Charger ID is required")
    private String chargerId;

    @Schema(description = "ID of the connector to reserve", example = "1")
    @NotNull(message = "Connector ID is required")
    private Integer connectorId;

    @Schema(description = "Identity tag for the reservation", example = "RFID-123")
    private String idTag;

    @Schema(description = "Expiry date and time of the reservation", example = "2026-06-11T12:00:00")
    @NotNull(message = "Expiry date is required")
    @Future(message = "Expiry date must be in the future")
    private LocalDateTime expiryDate;
}
