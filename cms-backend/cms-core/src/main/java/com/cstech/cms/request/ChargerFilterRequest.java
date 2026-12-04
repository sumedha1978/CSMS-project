package com.cstech.cms.request;

import com.cstech.cms.enums.ChargerState;
import com.cstech.cms.enums.ConnectionStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.AssertTrue;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "Request object for filtering and paginating chargers")
public class ChargerFilterRequest {

    @Schema(description = "Filter by specific charger ID", example = "CHR-001")
    private String id;

    @Schema(description = "Filter by vendor name", example = "Delta")
    private String vendor;

    @Schema(description = "Filter by model name", example = "DC Fast Charger")
    private String model;

    @Schema(description = "Filter by enabled status", example = "true")
    private Boolean enabled;

    @Schema(description = "Filter by registration status", example = "true")
    private Boolean registered;

    @Schema(description = "Filter by operational state")
    private ChargerState state;

    @Schema(description = "Filter by connection status")
    private ConnectionStatus connectionStatus;

    @Schema(description = "Start date for heartbeat range (ISO-8601)")
    private LocalDateTime startHeartbeat;

    @Schema(description = "End date for heartbeat range (ISO-8601)")
    private LocalDateTime endHeartbeat;

    @Schema(description = "Keyword search across IDs, models, and locations", example = "Pune")
    private String keyword;

    @Min(value = 0, message = "page must be greater than or equal to 0")
    @Schema(description = "Zero-based page index", example = "0")
    private Integer page;

    @Min(value = 1, message = "pageSize must be greater than or equal to 1")
    @Max(value = 100, message = "pageSize must be less than or equal to 100")
    @Schema(description = "Number of records per page", example = "10")
    private Integer pageSize;

    @Size(max = 50, message = "sortBy must be at most 50 characters")
    @Schema(description = "Field to sort by", example = "lastHeartbeat")
    private String sortBy = "lastHeartbeat";

    @Pattern(regexp = "(?i)ASC|DESC", message = "sortDirection must be ASC or DESC")
    @Schema(description = "Sort direction", example = "DESC", allowableValues = {"ASC", "DESC"})
    private String sortDirection = "DESC";

    @AssertTrue(message = "startHeartbeat must be before or equal to endHeartbeat")
    public boolean isHeartbeatRangeValid() {
        return startHeartbeat == null || endHeartbeat == null || !startHeartbeat.isAfter(endHeartbeat);
    }

}
