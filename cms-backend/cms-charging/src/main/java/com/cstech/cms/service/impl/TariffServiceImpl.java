package com.cstech.cms.service.impl;

import com.cstech.cms.response.TariffScheduleResponse;
import com.cstech.cms.service.TariffService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Collections;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class TariffServiceImpl implements TariffService {

    private final RestTemplate restTemplate;

    @Value("${billing.service.url:http://localhost:8090}")
    private String billingServiceUrl;

    @Override
    public List<TariffScheduleResponse> getSchedulesBySite(Long siteId) {
        try {
            String url = billingServiceUrl + "/api/admin/tariff/schedules/site/" + siteId;
            ResponseEntity<List<TariffScheduleResponse>> response = restTemplate.exchange(
                    url,
                    HttpMethod.GET,
                    null,
                    new ParameterizedTypeReference<List<TariffScheduleResponse>>() {}
            );
            return response.getBody() != null ? response.getBody() : Collections.emptyList();
        } catch (Exception e) {
            log.error("Failed to fetch tariff schedules for site {} from billing service: {}", siteId, e.getMessage());
            return Collections.emptyList();
        }
    }
}
