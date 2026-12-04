package com.cstech.cms.seeder;

import com.cstech.cms.entity.Charger;
import com.cstech.cms.entity.ConnectorStatus;
import com.cstech.cms.enums.ConnectorOperationalStatus;
import com.cstech.cms.enums.ConnectorType;
import com.cstech.cms.ocpp.error.OcppErrorCode;
import com.cstech.cms.repository.ChargerRepository;
import com.cstech.cms.repository.ConnectorStatusRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
@Order(2)
public class ConnectorStatusDataSeeder implements CommandLineRunner {

    private final ChargerRepository chargerRepository;
    private final ConnectorStatusRepository connectorStatusRepository;

    @Override
    public void run(String... args) {
        log.info("Checking and seeding default connector status records...");
        List<Charger> chargers = chargerRepository.findAll();
        List<ConnectorStatus> newConnectors = new ArrayList<>();

        for (Charger charger : chargers) {
            String chargerId = charger.getId(); // Note: Entity primary key is id, matching chargerId
            List<ConnectorStatus> existing = connectorStatusRepository.findByChargerId(chargerId);
            if (existing == null || existing.isEmpty()) {
                log.info("Seeding default connectors for charger: {}", chargerId);
                // Seed 2 default connectors per charger
                for (int connectorId = 1; connectorId <= 2; connectorId++) {
                    newConnectors.add(ConnectorStatus.builder()
                            .companyId(charger.getCompanyId() != null ? charger.getCompanyId() : 1L)
                            .siteId(charger.getSiteId())
                            .chargerId(chargerId)
                            .connectorId(connectorId)
                            .status(ConnectorOperationalStatus.Available)
                            .errorCode(OcppErrorCode.NoError)
                            .lastStatusUpdate(LocalDateTime.now())
                            .connectorType(connectorId == 1 ? ConnectorType.CCS1 : ConnectorType.CCS2)
                            .build());
                }
            }
        }

        if (!newConnectors.isEmpty()) {
            connectorStatusRepository.saveAll(newConnectors);
            log.info("Successfully seeded {} connector status records.", newConnectors.size());
        } else {
            log.info("Connector status records already initialized.");
        }
    }
}
