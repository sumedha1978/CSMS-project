package com.cstech.cms.controller;

import com.cstech.cms.dto.vehicle.VehicleResponse;
import com.cstech.cms.dto.vehicle.VehicleSearchRequest;
import com.cstech.cms.response.ApiResponse;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.response.ResponseMessage;
import com.cstech.cms.service.VehicleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/vehicles")
@RequiredArgsConstructor
@Tag(name = "Vehicle Management", description = "Endpoints for searching and retrieving vehicle information")
public class VehicleController {

    private final VehicleService vehicleService;

    @Operation(
            summary = "Search vehicles",
            description = "Search for vehicles based on various criteria like brand, model, segment, and connector types with pagination.",
            security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Vehicles retrieved successfully",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400",
                    description = "Invalid search criteria",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ApiResponse.class)
                    )
            )
    })
    @PostMapping("/search")
    public ResponseEntity<ApiResponse<PageResponse<VehicleResponse>>> searchVehicles(
            @RequestBody @Valid VehicleSearchRequest request) {

        PageResponse<VehicleResponse> response = vehicleService.searchVehicles(request);

        return ResponseEntity.ok(
                ApiResponse.<PageResponse<VehicleResponse>>builder()
                        .data(response)
                        .message(List.of(new ResponseMessage("Vehicles retrieved successfully")))
                        .status(true)
                        .build()
        );
    }
}
