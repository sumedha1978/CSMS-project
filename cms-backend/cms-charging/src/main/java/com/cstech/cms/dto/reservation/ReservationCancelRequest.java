package com.cstech.cms.dto.reservation;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@AllArgsConstructor
@NoArgsConstructor
@Setter
@Getter
@Builder
@Schema(description = "Request to cancel a reservation")
public class ReservationCancelRequest {
    @Schema(description = "Reason for cancellation", example = "User changed mind")
    private String reason;
}
