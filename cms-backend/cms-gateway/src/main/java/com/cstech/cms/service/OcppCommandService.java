package com.cstech.cms.service;

import com.cstech.cms.context.TenantContext;
import com.cstech.cms.entity.Charger;
import com.cstech.cms.entity.OcppCommand;
import com.cstech.cms.enums.CommandStatus;
import com.cstech.cms.repository.ChargerRepository;
import com.cstech.cms.repository.OcppCommandRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class OcppCommandService {

    private final OcppCommandRepository repository;
    private final ChargerRepository chargerRepository;
    private final ObjectMapper objectMapper;

    public OcppCommand create(
            String chargerId,
            Integer connectorId,
            String commandType,
            Object payload
    ) {

        log.info("COMMAND CREATE STEP 1");

        Charger charger = chargerRepository.findById(chargerId)
                .orElseThrow(() -> new IllegalStateException("Charger not found"));
        log.info("COMMAND CREATE STEP 2");
        String payloadJson = serialize(payload);
        log.info("COMMAND CREATE STEP 3");
        OcppCommand command = OcppCommand.builder()
                .uid(UUID.randomUUID().toString().replace("-", "").substring(0, 10))
                .companyId(charger.getCompanyId())
                .siteId(charger.getSiteId())
                .chargerId(chargerId)
                .connectorId(connectorId)
                .commandType(commandType)
                .requestedBy(TenantContext.getCurrentUser())
                .requestPayload(payloadJson)
                .status(CommandStatus.CREATED)
                .build();
        log.info("COMMAND CREATE STEP 4");
        return repository.save(command);
    }

    public void markSent(Long commandId) {

        repository.findById(commandId)
                .ifPresent(command -> {

                    command.setStatus(CommandStatus.SENT);
                    command.setSentAt(LocalDateTime.now());

                    repository.save(command);
                });
    }

    public void markAccepted(
            String uid,
            String responsePayload
    ) {
        log.info("MARK ACCEPTED -> uid={}", uid);
        repository.findByUid(uid)
                .ifPresentOrElse(command -> {

                    command.setResponsePayload(responsePayload);
                    command.setCompletedAt(LocalDateTime.now());

                    CommandStatus status =
                            determineCommandStatus(responsePayload);

                    command.setStatus(status);

                    repository.save(command);
                    log.info("COMMAND UPDATED TO ACCEPTED -> uid={}", uid);
                }, () -> log.warn("COMMAND NOT FOUND BY UID -> uid={}", uid));
    }

    public void markRejected(
            String uid,
            String errorMessage
    ) {
        log.info("MARK REJECTED -> uid={}", uid);
        repository.findByUid(uid)
                .ifPresentOrElse(command -> {

                    command.setStatus(CommandStatus.REJECTED);
                    command.setErrorMessage(errorMessage);
                    command.setResponsePayload(errorMessage);
                    command.setCompletedAt(LocalDateTime.now());

                    repository.save(command);
                    log.info("COMMAND UPDATED TO REJECTED -> uid={}", uid);
                }, () -> log.warn("COMMAND NOT FOUND BY UID -> uid={}", uid));
    }

    public void markTimeout(Long commandId) {

        repository.findById(commandId)
                .ifPresent(command -> {

                    command.setStatus(CommandStatus.TIMEOUT);
                    command.setCompletedAt(LocalDateTime.now());

                    repository.save(command);
                });
    }

    public void markFailed(
            Long commandId,
            String error
    ) {

        repository.findById(commandId)
                .ifPresent(command -> {

                    command.setStatus(CommandStatus.FAILED);
                    command.setErrorMessage(error);
                    command.setCompletedAt(LocalDateTime.now());

                    repository.save(command);
                });
    }

    public OcppCommand findByUid(String uid) {
        return repository.findByUid(uid).orElse(null);
    }

    private String serialize(Object payload) {

        try {
            return objectMapper.writeValueAsString(payload);
        } catch (Exception e) {
            return "{}";
        }
    }

    private CommandStatus determineCommandStatus(
            String responsePayload
    ) {

        if (responsePayload == null || responsePayload.isBlank()) {
            return CommandStatus.ACCEPTED;
        }

        String payload = responsePayload.toLowerCase();

        if (payload.contains("\"status\":\"accepted\"")) {
            return CommandStatus.ACCEPTED;
        }

        if (payload.contains("\"status\":\"rejected\"")) {
            return CommandStatus.REJECTED;
        }

        if (payload.contains("\"status\":\"occupied\"")) {
            return CommandStatus.REJECTED;
        }

        if (payload.contains("\"status\":\"unavailable\"")) {
            return CommandStatus.REJECTED;
        }

        if (payload.contains("\"status\":\"faulted\"")) {
            return CommandStatus.REJECTED;
        }

        return CommandStatus.ACCEPTED;
    }
}