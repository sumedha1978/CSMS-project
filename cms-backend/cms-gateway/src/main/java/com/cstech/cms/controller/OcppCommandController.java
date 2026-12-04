package com.cstech.cms.controller;

import com.cstech.cms.ocpp.command.RemoteCommandService;
import com.fasterxml.jackson.databind.JsonNode;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@RequestMapping("/api/ocpp")
@Tag(name = "OCPP Commands", description = "Endpoints for sending remote commands to charging stations")
public class OcppCommandController {
    private final RemoteCommandService remoteCommandService;

    public OcppCommandController(RemoteCommandService remoteCommandService) {
        this.remoteCommandService=remoteCommandService;
    }


    @Operation(
            summary = "Remote start transaction",
            description = "Sends a request to a charging station to start a charging session on a specific connector."
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "202",
                    description = "Remote start command successfully sent to the charger"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400",
                    description = "Invalid request or charger is offline"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403",
                    description = "Access denied"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404",
                    description = "Charger not found"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error or command timeout"
            )
    })
    @PostMapping("/remote-start/{chargerId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT', 'ENGINEER')")
    public ResponseEntity<String> remoteStart(
            @PathVariable String chargerId,
            @RequestParam int connectorId,
            @RequestParam String idTag
    ) {
        log.info(
                "REMOTE START API HIT -> chargerId={}, connectorId={}, idTag={}",
                chargerId,
                connectorId,
                maskIdTag(idTag)
        );
        remoteCommandService.remoteStart(chargerId, connectorId, idTag);
        return ResponseEntity.accepted().body("RemoteStart sent to " + chargerId);
    }


    @Operation(
            summary = "Remote stop transaction",
            description = "Sends a request to a charging station to stop an ongoing charging session."
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "202",
                    description = "Remote stop command successfully sent to the charger"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400",
                    description = "Invalid request or charger is offline"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403",
                    description = "Access denied"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404",
                    description = "Charger not found"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error or command timeout"
            )
    })
    @PostMapping("/remote-stop/{chargerId}/{transactionId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT', 'ENGINEER')")
    public ResponseEntity<JsonNode> remoteStop(
            @PathVariable String chargerId,
            @PathVariable int transactionId) {

        JsonNode response = remoteCommandService.remoteStop(chargerId, transactionId);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/reserve-now/{chargerId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT', 'ENGINEER')")
    public ResponseEntity<JsonNode> reserveNow(
            @PathVariable String chargerId,
            @RequestParam int connectorId,
            @RequestParam String idTag,
            @RequestParam String expiryDate,
            @RequestParam int reservationId
    ) {
        log.info("RESERVE NOW API HIT -> chargerId={}, connectorId={}, idTag={}, expiryDate={}, reservationId={}",
                chargerId, connectorId, maskIdTag(idTag), expiryDate, reservationId);
        JsonNode response = remoteCommandService.reserveNow(chargerId, connectorId, idTag, expiryDate, reservationId);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/cancel-reservation/{chargerId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT', 'ENGINEER')")
    public ResponseEntity<JsonNode> cancelReservation(
            @PathVariable String chargerId,
            @RequestParam int reservationId
    ) {
        log.info("CANCEL RESERVATION API HIT -> chargerId={}, reservationId={}", chargerId, reservationId);
        JsonNode response = remoteCommandService.cancelReservation(chargerId, reservationId);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/set-charging-profile/{chargerId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT', 'ENGINEER')")
    public ResponseEntity<JsonNode> setChargingProfile(
            @PathVariable String chargerId,
            @RequestBody com.cstech.cms.request.SetChargingProfileRequest request
    ) {
        log.info("SET CHARGING PROFILE API HIT -> chargerId={}", chargerId);
        JsonNode response = remoteCommandService.setChargingProfile(chargerId, request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/clear-charging-profile/{chargerId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT', 'ENGINEER')")
    public ResponseEntity<JsonNode> clearChargingProfile(
            @PathVariable String chargerId,
            @RequestBody com.cstech.cms.request.ClearChargingProfileRequest request
    ) {
        log.info("CLEAR CHARGING PROFILE API HIT -> chargerId={}", chargerId);
        JsonNode response = remoteCommandService.clearChargingProfile(chargerId, request);
        return ResponseEntity.ok(response);
    }

    private String maskIdTag(String idTag) {
        if (idTag == null || idTag.length() <= 4) {
            return "****";
        }
        return "****" + idTag.substring(idTag.length() - 4);
    }

}

