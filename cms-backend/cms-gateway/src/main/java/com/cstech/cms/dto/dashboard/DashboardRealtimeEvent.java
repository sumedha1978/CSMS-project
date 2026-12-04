package com.cstech.cms.dto.dashboard;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class DashboardRealtimeEvent {

    private DashboardEventType eventType;
    private Long companyId;
    private Long siteId;
    private String chargerId;
    private Integer transactionId;
    private LocalDateTime timestamp;
    private Object payload;
}
