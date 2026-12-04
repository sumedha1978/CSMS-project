package com.cstech.cms.service;

import com.cstech.cms.entity.ChargingTransaction;
import com.cstech.cms.entity.PeakPowerPolicy;
import com.cstech.cms.enums.PeakPowerAction;
import com.cstech.cms.enums.TransactionState;
import com.cstech.cms.repository.PeakPowerPolicyRepository;
import com.cstech.cms.repository.TransactionRepository;
import com.cstech.cms.request.ClearChargingProfileRequest;
import com.cstech.cms.request.SetChargingProfileRequest;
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
import java.math.RoundingMode;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class LoadBalancingService {

    private final TransactionRepository transactionRepository;
    private final PeakPowerPolicyRepository policyRepository;
    private final TransactionService transactionService;
    private final RestTemplate restTemplate;

    @Value("${gateway.service.url:http://localhost:8089}")
    private String gatewayServiceUrl;

    private static final BigDecimal MIN_POWER_W = BigDecimal.valueOf(1380);

    public void rebalance(Long siteId) {

        PeakPowerPolicy policy =
                policyRepository
                        .findBySiteIdAndEnabledTrue(siteId)
                        .orElse(null);

        if (policy == null) {
            return;
        }

        if (policy.getAction() != PeakPowerAction.REDUCE_EXISTING_SESSIONS &&
            policy.getAction() != PeakPowerAction.STOP_OLDEST_SESSION) {
            return;
        }

        List<ChargingTransaction> activeSessions =
                new java.util.ArrayList<>(transactionRepository.findBySiteIdAndState(
                        siteId,
                        TransactionState.ACTIVE
                ));

        if (activeSessions.isEmpty()) {
            return;
        }

        // Sort by start time (oldest first)
        activeSessions.sort((a, b) -> {
            if (a.getStartTime() == null) return 1;
            if (b.getStartTime() == null) return -1;
            return a.getStartTime().compareTo(b.getStartTime());
        });

        if (policy.getAction() == PeakPowerAction.REDUCE_EXISTING_SESSIONS) {
            applyFairShare(siteId, policy.getMaxPowerW(), activeSessions);
        } else if (policy.getAction() == PeakPowerAction.STOP_OLDEST_SESSION) {
            ensureLimitByStopping(siteId, policy.getMaxPowerW(), activeSessions);
        }
    }

    private void applyFairShare(Long siteId, BigDecimal maxPowerW, List<ChargingTransaction> activeSessions) {
        BigDecimal powerPerSession =
                maxPowerW.divide(
                        BigDecimal.valueOf(activeSessions.size()),
                        2,
                        RoundingMode.DOWN
                );

        // 🛡️ Safety Check: Minimum 6A (approx 1380W)
        if (powerPerSession.compareTo(MIN_POWER_W) < 0) {
            log.warn(
                    "Site overloaded! Required power per session ({}W) is below minimum 6A ({}W).",
                    powerPerSession,
                    MIN_POWER_W
            );
            
            // If we are extremely overloaded, stop the oldest session and try again
            if (activeSessions.size() > 1) {
                log.info("Stopping oldest session to alleviate overload -> siteId={}", siteId);
                stopSession(activeSessions.get(0));
                rebalance(siteId); // Recursive call to redistribute with one less session
                return;
            }
            
            powerPerSession = MIN_POWER_W;
        }

        log.info(
                "Load balancing (Fair Share) -> site={}, sessions={}, power={}W",
                siteId,
                activeSessions.size(),
                powerPerSession
        );

        for (ChargingTransaction tx : activeSessions) {
            applyLimit(
                    tx.getChargerId(),
                    tx.getConnectorId(),
                    tx.getTransactionId(),
                    powerPerSession
            );
        }
    }

    private void ensureLimitByStopping(Long siteId, BigDecimal maxPowerW, List<ChargingTransaction> activeSessions) {
        // Simple logic: If we have ANY sessions, and we are over limit, stop oldest.
        // But how do we know we are over limit if we don't limit power?
        // We assume each session draws at least MIN_POWER_W, or better, we look at current load.
        // For simplicity, if we have more than 1 session and it's a small site, we might need to stop.
        
        // Let's assume each active session draws its full capacity (e.g. 11kW or 22kW).
        // If we don't have charger capacity info here, we use a safe default like 11kW.
        BigDecimal estimatedLoad = BigDecimal.valueOf(activeSessions.size()).multiply(BigDecimal.valueOf(11000));
        
        if (estimatedLoad.compareTo(maxPowerW) > 0 && activeSessions.size() > 1) {
            log.warn("Site limit exceeded with {} sessions. Stopping oldest session.", activeSessions.size());
            stopSession(activeSessions.get(0));
            rebalance(siteId);
            return;
        }
        
        log.info("Load balancing (Stop Oldest) -> site={}, sessions={}, estimatedLoad={}W", siteId, activeSessions.size(), estimatedLoad);
    }

    private void stopSession(ChargingTransaction tx) {
        try {
            log.info("System-triggered RemoteStop -> tx={}", tx.getTransactionId());
            String url = gatewayServiceUrl + "/api/ocpp/remote-stop/" + tx.getChargerId() + "/" + tx.getTransactionId();
            callGateway(url);
            transactionService.forceStopWithEnergyRecovery(tx, "Local-LoadBalancing");
        } catch (Exception ex) {
            log.error("Failed to stop transaction during load balancing -> tx={}", tx.getTransactionId(), ex);
        }
    }

    private void applyLimit(
            String chargerId,
            Integer connectorId,
            Integer transactionId,
            BigDecimal limitW
    ) {

        try {
            SetChargingProfileRequest request = SetChargingProfileRequest.builder()
                    .connectorId(connectorId)
                    .chargingProfileId(transactionId)
                    .stackLevel(0)
                    .chargingProfilePurpose("TxProfile")
                    .chargingProfileKind("Absolute")
                    .chargingRateUnit("W")
                    .limitW(limitW)
                    .build();

            String url = gatewayServiceUrl + "/api/ocpp/set-charging-profile/" + chargerId;
            callGatewayWithBody(url, request);
        } catch (Exception ex) {
            log.error("Failed to apply charging profile -> tx={}", transactionId, ex);
        }
    }

    public void clearProfile(
            ChargingTransaction tx
    ) {

        try {
            ClearChargingProfileRequest request = ClearChargingProfileRequest.builder()
                    .connectorId(tx.getConnectorId())
                    .chargingProfileId(tx.getTransactionId())
                    .build();

            String url = gatewayServiceUrl + "/api/ocpp/clear-charging-profile/" + tx.getChargerId();
            callGatewayWithBody(url, request);
        } catch (Exception ex) {
            log.error("Failed to clear profile -> tx={}", tx.getTransactionId(), ex);
        }
    }

    private JsonNode callGateway(String url) {
        HttpHeaders headers = new HttpHeaders();
        String authHeader = getAuthorizationHeader();
        if (authHeader != null) {
            headers.set("Authorization", authHeader);
        }
        HttpEntity<Void> entity = new HttpEntity<>(headers);
        return restTemplate.exchange(url, HttpMethod.POST, entity, JsonNode.class).getBody();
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
