package com.cstech.cms.service.impl;

import com.cstech.cms.repository.ChargerRepository;
import com.cstech.cms.request.SetChargingProfileRequest;
import com.cstech.cms.response.TariffScheduleResponse;
import com.cstech.cms.service.SmartChargingService;
import com.cstech.cms.service.TariffService;
import com.fasterxml.jackson.databind.JsonNode;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.math.BigDecimal;
import java.util.List;

@Service
@Slf4j
@RequiredArgsConstructor
public class SmartChargingServiceImpl implements SmartChargingService {

    private final TariffService tariffService;
    private final ChargerRepository chargerRepository;
    private final RestTemplate restTemplate;

    @Value("${gateway.service.url:http://localhost:8089}")
    private String gatewayServiceUrl;

    @Override
    public void applyTariffSchedulesToSite(Long siteId) {
        List<TariffScheduleResponse> schedules = tariffService.getSchedulesBySite(siteId);
        if (schedules.isEmpty()) return;

        chargerRepository.findAllBySiteId(siteId).forEach(charger -> {
            try {
                TariffScheduleResponse current = findCurrentSchedule(schedules);
                if (current != null && current.getMaxChargingPowerKw() != null) {
                    SetChargingProfileRequest request = SetChargingProfileRequest.builder()
                            .connectorId(0)
                            .chargingProfileId(999)
                            .stackLevel(1)
                            .chargingProfilePurpose("ChargePointMaxProfile")
                            .chargingProfileKind("Absolute")
                            .chargingRateUnit("W")
                            .limitW(current.getMaxChargingPowerKw().multiply(BigDecimal.valueOf(1000)))
                            .build();
                    String url = gatewayServiceUrl + "/api/ocpp/set-charging-profile/" + charger.getId();
                    callGatewayWithBody(url, request);
                }
            } catch (Exception e) {
                log.error("Failed to apply tariff schedule to charger {}", charger.getId(), e);
            }
        });
    }

    private TariffScheduleResponse findCurrentSchedule(List<TariffScheduleResponse> schedules) {
        java.time.LocalTime now = java.time.LocalTime.now();
        return schedules.stream()
                .filter(s -> !now.isBefore(s.getStartTime()) && now.isBefore(s.getEndTime()))
                .findFirst()
                .orElse(null);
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
}
