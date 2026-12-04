package com.cstech.cms.service;

import com.cstech.cms.request.AlertFilterRequest;
import com.cstech.cms.request.AlertRequest;
import com.cstech.cms.response.AlertResponse;
import com.cstech.cms.response.PageResponse;

import java.util.List;

public interface AlertService {
    List<AlertResponse> activeAlerts();

    List<AlertResponse> resolvedAlerts();

    List<AlertResponse> allAlerts();

    List<AlertResponse> chargerAlerts(String chargerId);

    PageResponse<AlertResponse> searchResolvedChargerAlerts(String chargerId, AlertFilterRequest req);

    void resolve(Long alertId, String reason);

    AlertResponse raise(AlertRequest alertRequest);

    int autoResolveForCharger(String chargerId, String reason);

    PageResponse<AlertResponse> searchAlerts(AlertFilterRequest req);

    void exportAlerts(AlertFilterRequest req, jakarta.servlet.http.HttpServletResponse response) throws java.io.IOException;
}
