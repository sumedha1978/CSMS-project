package com.cstech.cms.service;

import com.cstech.cms.context.TenantContext;
import com.cstech.cms.entity.OcppMessageLog;
import com.cstech.cms.repository.ChargerRepository;
import com.cstech.cms.repository.OcppMessageLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class OcppMessageLogService {

    private final OcppMessageLogRepository repository;
    private final ChargerRepository chargerRepository;

    public void log(
            String chargerId,
            Integer connectorId,
            Integer transactionId,
            String messageType,
            String direction,
            String request,
            String response) {

        OcppMessageLog log = new OcppMessageLog();

        Long companyId = TenantContext.getCurrentTenant();
        if (companyId == null && chargerId != null) {
            var charger = chargerRepository.findById(chargerId).orElse(null);
            if (charger != null) {
                companyId = charger.getCompanyId();
                log.setSiteId(charger.getSiteId());
            }
        } else if (chargerId != null) {
            chargerRepository.findById(chargerId).ifPresent(charger -> log.setSiteId(charger.getSiteId()));
        }

        log.setCompanyId(companyId);
        log.setChargerId(chargerId);
        log.setConnectorId(connectorId);
        log.setTransactionId(transactionId);
        log.setMessageType(messageType);
        log.setDirection(direction);
        log.setRequestPayload(request);
        log.setResponsePayload(response);

        repository.save(log);
    }
}
