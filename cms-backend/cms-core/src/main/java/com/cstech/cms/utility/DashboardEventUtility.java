package com.cstech.cms.utility;

import com.cstech.cms.dto.dashboard.DashboardEventType;
import com.cstech.cms.enums.DashboardEventSubType;

import com.cstech.cms.request.ChargerStateRequest;
import com.cstech.cms.request.ConnectorRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class DashboardEventUtility {
    // Decoupled version of DashboardEventUtility for Core Service
    // In production microservices, this publishes events to a Kafka topic
    
    
    public void createConnectorEvent(ConnectorRequest connectorRequest,
                                     DashboardEventType dashboardEventType,
                                     DashboardEventSubType dashboardEventSubType) {
        log.info("Decoupled Connector Event: {}, Type: {}, SubType: {}", connectorRequest, dashboardEventType, dashboardEventSubType);
    }

    public void createChargerEvent(ChargerStateRequest chargerRequest,
                                   DashboardEventType dashboardEventType,
                                   DashboardEventSubType dashboardEventSubType) {
        log.info("Decoupled Charger Event: {}, Type: {}, SubType: {}", chargerRequest, dashboardEventType, dashboardEventSubType);
    }
}
