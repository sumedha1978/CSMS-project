package com.cstech.cms.controller;

import com.cstech.cms.dto.reservation.ReservationCancelRequest;
import com.cstech.cms.dto.reservation.ReservationCreateRequest;
import com.cstech.cms.dto.reservation.ReservationResponse;
import com.cstech.cms.response.ApiResponse;
import com.cstech.cms.response.ResponseMessage;
import com.cstech.cms.service.ReservationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/reservations")
@RequiredArgsConstructor
@Tag(name = "Reservation Management", description = "Endpoints for creating, cancelling and managing charger reservations")
public class ReservationController {

    private final ReservationService reservationService;

    @Operation(
            summary = "Create a new reservation",
            description = "Creates a new reservation for a charger connector",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Reservation Created Successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Invalid request data"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Charger or connector not found")
    })
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT', 'ENGINEER', 'CUSTOMER')")
    @PostMapping
    public ResponseEntity<ApiResponse<ReservationResponse>> create(
            @RequestBody @Valid ReservationCreateRequest request) {
        ReservationResponse reservation = reservationService.createReservation(request);
        return ResponseEntity.ok(ApiResponse.<ReservationResponse>builder()
                .data(reservation)
                .status(Boolean.TRUE)
                .message(List.of(new ResponseMessage("Reservation Created Successfully")))
                .build());
    }

    @Operation(
            summary = "Get reservation by ID",
            description = "Retrieve details for a specific reservation",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Reservation Details Retrieved Successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Reservation not found")
    })
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT', 'ENGINEER', 'CUSTOMER')")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ReservationResponse>> getOne(
            @Parameter(description = "ID of the reservation to retrieve") @PathVariable Long id) {
        ReservationResponse reservation = reservationService.getReservation(id);
        return ResponseEntity.ok(ApiResponse.<ReservationResponse>builder()
                .data(reservation)
                .status(Boolean.TRUE)
                .message(List.of(new ResponseMessage("Reservation Details Retrieved Successfully")))
                .build());
    }

    @Operation(
            summary = "Get all reservations",
            description = "Retrieve a list of all reservations for the current company",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "All Reservations Retrieved Successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied")
    })
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT', 'ENGINEER')")
    @GetMapping
    public ResponseEntity<ApiResponse<List<ReservationResponse>>> getAll() {
        List<ReservationResponse> reservations = reservationService.listReservations();
        return ResponseEntity.ok(ApiResponse.<List<ReservationResponse>>builder()
                .data(reservations)
                .status(Boolean.TRUE)
                .message(List.of(new ResponseMessage("All Reservations Retrieved Successfully")))
                .build());
    }

    @Operation(
            summary = "Cancel a reservation",
            description = "Cancels an active reservation",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Reservation Cancelled Successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Reservation not found")
    })
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT', 'ENGINEER', 'CUSTOMER')")
    @PutMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<ReservationResponse>> cancel(
            @Parameter(description = "ID of the reservation to cancel") @PathVariable Long id,
            @RequestBody ReservationCancelRequest request) {
        ReservationResponse reservation = reservationService.cancelReservation(id, request);
        return ResponseEntity.ok(ApiResponse.<ReservationResponse>builder()
                .data(reservation)
                .status(Boolean.TRUE)
                .message(List.of(new ResponseMessage("Reservation Cancelled Successfully")))
                .build());
    }
}
