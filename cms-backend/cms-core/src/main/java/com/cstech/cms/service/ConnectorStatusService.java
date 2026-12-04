package com.cstech.cms.service;

import com.cstech.cms.dto.connector.ConnectorStatusResponse;
import com.cstech.cms.enums.ConnectorOperationalStatus;
import com.cstech.cms.request.ConnectorRequest;

import java.util.List;


public interface ConnectorStatusService {
    void update(
            ConnectorRequest connectorRequest
//            String chargerId,
//            Integer connectorId,
//            ConnectorOperationalStatus status,
//            OcppErrorCode errorCode,
//            String vendorErrorCode
    );

    ConnectorOperationalStatus getStatus(String chargerId, Integer connectorId);

    boolean isMeterAllowed(String chargerId, Integer connectorId);

    boolean isAvailable(String chargerId, Integer connectorId);

    void resetAllConnectors(String chargerId, ConnectorOperationalStatus status);

    List<ConnectorStatusResponse> getActiveConnectors();

    List<ConnectorStatusResponse> getAllConnectorStatuses();

    List<ConnectorStatusResponse> getConnectorsByChargerId(String chargerId);
}
