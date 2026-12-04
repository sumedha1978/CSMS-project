package com.cstech.cms.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "Request object for filtering and paginating OCPP message logs")
public class OcppMessageLogFilterRequest {

    @Schema(description = "Filter by charger ID", example = "CHARGER-001")
    private String chargerId;

    @Schema(description = "Filter by connector ID", example = "1")
    private Integer connectorId;

    @Schema(description = "Filter by transaction ID", example = "1001")
    private Integer transactionId;

    @Schema(description = "Filter by message types (e.g., BootNotification, Heartbeat)", example = "[\"BootNotification\", \"Heartbeat\"]")
    private List<String> messageType;

    @Schema(description = "Filter by direction (REQ or CONF)", example = "REQ")
    private String direction;

    @Schema(description = "Start date for log creation (ISO-8601)")
    private LocalDateTime startDate;

    @Schema(description = "End date for log creation (ISO-8601)")
    private LocalDateTime endDate;

    @Schema(description = "Keyword search across charger ID, message type, and direction", example = "Boot")
    private String keyword;

    // Pagination
    @Min(value = 0)
    private Integer page = 0;

    @Min(value = 1)
    @Max(value = 100)
    private Integer size = 20;

    // Sorting
    @Size(max = 50)
    private String sortBy = "createdAt";

    @Pattern(regexp = "(?i)ASC|DESC")
    private String sortDirection = "DESC";
}
