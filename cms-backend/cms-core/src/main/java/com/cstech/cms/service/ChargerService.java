package com.cstech.cms.service;

import com.cstech.cms.dto.charger.ChargerCreateRequest;
import com.cstech.cms.dto.charger.ChargerFullStatusResponse;
import com.cstech.cms.dto.charger.ChargerResponse;
import com.cstech.cms.dto.charger.ChargerSearchResponse;
import com.cstech.cms.dto.charger.ChargerUpdateRequest;
import com.cstech.cms.request.ChargerFilterRequest;
import com.cstech.cms.entity.Charger;
import org.springframework.data.domain.Page;

import java.util.List;

public interface ChargerService {
    ChargerResponse register(ChargerCreateRequest chargerCreateRequest);

    ChargerResponse update(String chargerId, ChargerUpdateRequest chargerUpdateRequest);

    List<ChargerResponse> getAll();

    ChargerResponse getById(String chargerId);

    void markOnline(String chargerId);

    void markOffline(String chargerId);

    void updateHeartbeat(String chargerId);

    Charger getOrFail(String chargerId);

    void updateBootInfo(
            String chargerId,
            String vendor,
            String model,
            String firmware,
            String serialNumber,
            String iccid
            );

            Page<ChargerSearchResponse> searchChargers(ChargerFilterRequest req);

    void exportChargers(ChargerFilterRequest req, jakarta.servlet.http.HttpServletResponse response) throws java.io.IOException;

    boolean isBootAccepted(String chargerId);

    ChargerFullStatusResponse getChargerStatusWithConnectorsStatus(String chargerId);

    List<ChargerFullStatusResponse> getAllChargersStatusesWithConnectorsStatus();

    com.cstech.cms.response.PageResponse<ChargerFullStatusResponse> getFilteredChargersStatusesWithConnectorsStatus(ChargerFilterRequest req);

    List<ChargerResponse> getChargersBySiteId(Long siteId);

    List<ChargerFullStatusResponse> getChargersFullStatusBySiteId(Long siteId);
    }
