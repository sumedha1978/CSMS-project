package com.cstech.cms.dto.vehicle;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Request object for searching and filtering vehicles")
public class VehicleSearchRequest {

    @Schema(description = "Filter by brand name", example = "Tata Motors")
    private String brand;

    @Schema(description = "Filter by model name", example = "Nexon EV")
    private String model;

    @Schema(description = "Filter by segment", example = "Mass Passenger")
    private String segment;

    @Schema(description = "Filter by AC connector type", example = "Type 2")
    private String acConnector;

    @Schema(description = "Filter by DC connector type", example = "CCS2")
    private String dcConnector;

    @Schema(description = "Filter by market", example = "India")
    private String market;

    @Schema(description = "Filter by vehicle type", example = "4-Wheeler")
    private String vehicleType;

    @Schema(description = "Keyword search across brand and model", example = "Nexon")
    private String keyword;

    @Min(value = 0, message = "page must be greater than or equal to 0")
    @Schema(description = "Zero-based page index", example = "0")
    private Integer page = 0;

    @Min(value = 1, message = "pageSize must be greater than or equal to 1")
    @Max(value = 100, message = "pageSize must be less than or equal to 100")
    @Schema(description = "Number of records per page", example = "10")
    private Integer pageSize = 10;

    @Schema(description = "Field to sort by", example = "brand")
    private String sortBy = "brand";

    @Pattern(regexp = "(?i)ASC|DESC", message = "sortDirection must be ASC or DESC")
    @Schema(description = "Sort direction", example = "ASC", allowableValues = {"ASC", "DESC"})
    private String sortDirection = "ASC";
}
