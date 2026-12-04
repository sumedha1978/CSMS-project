package com.cstech.cms.messaging;

import com.cstech.cms.request.AlertRequest;
import com.cstech.cms.service.AlertService;
import com.cstech.cms.context.TenantContext;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class AlertEventConsumer {

    private final AlertService alertService;
    private final ObjectMapper objectMapper;

    @KafkaListener(topics = "alert-events", groupId = "cms-billing-analytics-group")
    public void consumeAlertEvent(String message) {
        log.info("Kafka: Received alert event in cms-billing-analytics: {}", message);
        try {
            AlertRequest request = objectMapper.readValue(message, AlertRequest.class);
            
            // Authenticate thread as SUPER_ADMIN so TenantSecurityUtil checks allow global lookups
            org.springframework.security.core.authority.SimpleGrantedAuthority authority =
                    new org.springframework.security.core.authority.SimpleGrantedAuthority("ROLE_SUPER_ADMIN");
            org.springframework.security.core.userdetails.User systemUser =
                    new org.springframework.security.core.userdetails.User("system@cstech.ai", "", java.util.List.of(authority));
            org.springframework.security.authentication.UsernamePasswordAuthenticationToken authToken =
                    new org.springframework.security.authentication.UsernamePasswordAuthenticationToken(systemUser, null, systemUser.getAuthorities());
            org.springframework.security.core.context.SecurityContextHolder.getContext().setAuthentication(authToken);

            if (request.getCompanyId() != null) {
                TenantContext.setCurrentTenant(request.getCompanyId());
            }
            try {
                alertService.raise(request);
                log.info("Saved alert for charger: {} to database", request.getChargerId());
            } finally {
                TenantContext.clear();
                org.springframework.security.core.context.SecurityContextHolder.clearContext();
            }
        } catch (Exception e) {
            log.error("Kafka: Failed to process alert event in cms-billing-analytics", e);
        }
    }
}
