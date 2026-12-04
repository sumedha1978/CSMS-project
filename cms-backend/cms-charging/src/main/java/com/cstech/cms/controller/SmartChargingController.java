package com.cstech.cms.controller;

import com.cstech.cms.request.ClearChargingProfileRequest;
import com.cstech.cms.request.SetChargingProfileRequest;
import com.cstech.cms.response.ApiResponse;
import com.cstech.cms.response.ResponseMessage;
import com.fasterxml.jackson.databind.JsonNode;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import com.cstech.cms.service.SmartChargingService;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/smart-charging")
@RequiredArgsConstructor
@Tag(name = "Smart Charging", description = "Endpoints for setting and clearing OCPP charging profiles")
@SecurityRequirement(name = "Bearer Authentication")
public class SmartChargingController {

    private final RestTemplate restTemplate;
    private final SmartChargingService smartChargingService;

    @Value("${gateway.service.url:http://localhost:8089}")
    private String gatewayServiceUrl;

    @Operation(summary = "Set a charging profile",
            description = "Sends an OCPP SetChargingProfile command to an online charger.")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Charging profile command completed",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Malformed request, invalid profile, offline charger, or command failure",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Authentication is required",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Charger not found",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class)))
    })
    @PostMapping("/{chargerId}")
    public ResponseEntity<ApiResponse<JsonNode>> setProfile(

            @PathVariable
            String chargerId,

            @RequestBody @Valid
            SetChargingProfileRequest request
    ) {
        String url = gatewayServiceUrl + "/api/ocpp/set-charging-profile/" + chargerId;
        JsonNode response = callGatewayWithBody(url, request);
        return ResponseEntity.ok(ApiResponse.<JsonNode>builder()
                .status(true)
                .message(List.of(new ResponseMessage("Charging profile set successfully")))
                .data(response)
                .build());
    }

    @Operation(summary = "Clear a charging profile",
            description = "Sends an OCPP ClearChargingProfile command to an online charger.")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Charging profile clear command completed",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Malformed request, offline charger, or command failure",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Authentication is required",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Access denied",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Charger not found",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class)))
    })
    @DeleteMapping("/{chargerId}")
    public ResponseEntity<ApiResponse<JsonNode>> clearProfile(

            @PathVariable
            String chargerId,

            @RequestBody @Valid
            ClearChargingProfileRequest request
    ) {
        String url = gatewayServiceUrl + "/api/ocpp/clear-charging-profile/" + chargerId;
        JsonNode response = callGatewayWithBody(url, request);
        return ResponseEntity.ok(ApiResponse.<JsonNode>builder()
                .status(true)
                .message(List.of(new ResponseMessage("Charging profile cleared successfully")))
                .data(response)
                .build());
    }

    private JsonNode callGatewayWithBody(String url, Object body) {
        HttpHeaders headers = new HttpHeaders();
        String authHeader = getAuthorizationHeader();
        if (authHeader != null) {
            headers.set("Authorization", authHeader);
        }
        HttpEntity<Object> entity = new HttpEntity<>(body, headers);
        return restTemplate.exchange(url, HttpMethod.POST, entity, JsonNode.class).getBody();
    }

    private String getAuthorizationHeader() {
        try {
            ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attrs != null) {
                HttpServletRequest req = attrs.getRequest();
                return req.getHeader("Authorization");
            }
        } catch (Exception e) {
            log.warn("Failed to get Authorization header from RequestContextHolder", e);
        }
        return null;
    }

    @PostMapping("/apply-tariff/site/{siteId}")
    public ResponseEntity<ApiResponse<Void>> applyTariffToSite(@PathVariable Long siteId) {
        smartChargingService.applyTariffSchedulesToSite(siteId);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .status(true)
                .message(List.of(new ResponseMessage("Schedules applied to chargers successfully")))
                .build());
    }
}
