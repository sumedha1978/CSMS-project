package com.cstech.cms.service.impl;

import com.cstech.cms.constants.ErrorConstants;
import com.cstech.cms.dto.connector.ConnectorStatusResponse;
import com.cstech.cms.dto.dashboard.DashboardEventType;
import com.cstech.cms.entity.ConnectorStatus;
import com.cstech.cms.entity.Charger;
import com.cstech.cms.enums.ConnectorOperationalStatus;
import com.cstech.cms.enums.DashboardEventSubType;
import com.cstech.cms.mapper.ConnectorMapper;
import com.cstech.cms.ocpp.error.OcppErrorCode;
import com.cstech.cms.repository.ChargerRepository;
import com.cstech.cms.repository.ConnectorStatusRepository;
import com.cstech.cms.request.ConnectorRequest;
import com.cstech.cms.service.ChargerStateService;
import com.cstech.cms.service.ConnectorStatusService;
import com.cstech.cms.utility.DashboardEventUtility;
import com.cstech.cms.utility.TenantSecurityUtil;
import jakarta.transaction.Transactional;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Slf4j
@Service
public class ConnectorStatusServiceImpl implements ConnectorStatusService {

    private final ConnectorStatusRepository connectorStatusRepository;
    private final ChargerRepository chargerRepository;
    private final ChargerStateService chargerStateService;
    private final DashboardEventUtility dashboardEventUtility;

    public ConnectorStatusServiceImpl(ConnectorStatusRepository connectorStatusRepository,
                                      ChargerRepository chargerRepository,
                                      ChargerStateService chargerStateService,
                                      DashboardEventUtility dashboardEventUtility) {
        this.connectorStatusRepository = connectorStatusRepository;
        this.chargerRepository = chargerRepository;
        this.chargerStateService = chargerStateService;
        this.dashboardEventUtility = dashboardEventUtility;
    }

    @Transactional
    @Caching(evict = {
            @CacheEvict(value = "connector_statuses", key = "#connectorRequest.chargerId + ':' + #connectorRequest.connectorId"),
            @CacheEvict(value = "connector_statuses_list", key = "#connectorRequest.chargerId")
    })
    public void update(ConnectorRequest connectorRequest) {
        log.info("received in updated method in ConnectorStatusService {}", connectorRequest.getStatus());
        Long companyId = null;
        try {
            companyId = TenantSecurityUtil.currentCompanyIdOrFail();
        } catch (Exception e) {
            companyId = resolveChargerCompanyId(connectorRequest.getChargerId());
        }
        if (companyId == null) {
            companyId = resolveChargerCompanyId(connectorRequest.getChargerId());
        }

        final Long finalCompanyId = companyId;
        ConnectorStatus cs = connectorStatusRepository
                .findByChargerIdAndConnectorIdAndCompanyId(
                        connectorRequest.getChargerId(),
                        connectorRequest.getConnectorId(),
                        finalCompanyId)
                .orElseGet(() -> buildConnectorStatus(connectorRequest, finalCompanyId));

        ConnectorOperationalStatus previousStatus = cs.getStatus();
        cs = cs.toBuilder()
                .companyId(cs.getCompanyId() != null ? cs.getCompanyId() : finalCompanyId)
                .siteId(cs.getSiteId() != null ? cs.getSiteId() : resolveChargerSiteId(connectorRequest.getChargerId()))
                .status(connectorRequest.getStatus() != null ? connectorRequest.getStatus() : cs.getStatus())
                .errorCode(connectorRequest.getErrorCode() != null ? connectorRequest.getErrorCode() : cs.getErrorCode())
                .vendorErrorCode(connectorRequest.getVendorErrorCode())
                .lastStatusUpdate(LocalDateTime.now())
                .build();

        connectorStatusRepository.save(cs);

        // Decoupled: Publish connector status event to dashboard/analytics via Kafka
        dashboardEventUtility.createConnectorEvent(connectorRequest,
                DashboardEventType.CONNECTOR_STATUS,
                DashboardEventSubType.CONNECTOR_STATUS_CHANGED);

        // Decoupled: Alarm/tamper checks and active transaction fault autostops live in downstream services
        if (connectorRequest.getStatus() == ConnectorOperationalStatus.Faulted &&
                previousStatus != ConnectorOperationalStatus.Faulted) {
            log.error("CONNECTOR FAULTED → chargerId={}, connectorId={}", 
                    connectorRequest.getChargerId(), connectorRequest.getConnectorId());
            // Decoupled: Downstream Charging service consumes ConnectorStatusUpdatedEvent to stop active transaction
        }

        if (previousStatus == ConnectorOperationalStatus.Faulted &&
                connectorRequest.getStatus() != ConnectorOperationalStatus.Faulted) {
            log.info("CONNECTOR FAULT CLEARED → chargerId={}, connectorId={}", 
                    connectorRequest.getChargerId(), connectorRequest.getConnectorId());
            // Decoupled: Downstream Alerts service consumes ConnectorStatusUpdatedEvent to auto-resolve alerts
        }

        // Recalculate charger overall state
        chargerStateService.recalculateFromConnectors(connectorRequest.getChargerId());
    }

    public ConnectorOperationalStatus getStatus(String chargerId, Integer connectorId) {
        return findVisibleConnectorStatus(chargerId, connectorId)
                .map(ConnectorStatus::getStatus)
                .orElse(ConnectorOperationalStatus.Available);
    }

    public boolean isMeterAllowed(String chargerId, Integer connectorId) {
        ConnectorOperationalStatus status = getStatus(chargerId, connectorId);
        return status == ConnectorOperationalStatus.Charging
                || status == ConnectorOperationalStatus.SuspendedEV
                || status == ConnectorOperationalStatus.SuspendedEVSE;
    }

    @Override
    public boolean isAvailable(String chargerId, Integer connectorId) {
        ConnectorOperationalStatus status = getStatus(chargerId, connectorId);
        return status == ConnectorOperationalStatus.Available || status == ConnectorOperationalStatus.Preparing;
    }

    @Transactional
    @Caching(evict = {
            @CacheEvict(value = "connector_statuses", allEntries = true),
            @CacheEvict(value = "connector_statuses_list", key = "#chargerId")
    })
    public void resetAllConnectors(String chargerId, ConnectorOperationalStatus status) {
        List<ConnectorStatus> connectors =
                TenantSecurityUtil.isGlobalSuperAdmin()
                        ? connectorStatusRepository.findByChargerId(chargerId)
                        : connectorStatusRepository.findByChargerIdAndCompanyId(chargerId, TenantSecurityUtil.currentCompanyIdOrFail());

        for (ConnectorStatus cs : connectors) {
            cs.setStatus(status);
            cs.setErrorCode(OcppErrorCode.NoError);
            cs.setLastStatusUpdate(LocalDateTime.now());

            ConnectorRequest resetConnectorRequest = ConnectorRequest.builder()
                    .chargerId(chargerId)
                    .connectorId(cs.getConnectorId())
                    .status(status)
                    .build();
            dashboardEventUtility.createConnectorEvent(resetConnectorRequest,
                    DashboardEventType.CONNECTOR_STATUS,
                    DashboardEventSubType.CONNECTOR_STATUS_CHANGED);
        }

        connectorStatusRepository.saveAll(connectors);
        chargerStateService.recalculateFromConnectors(chargerId);
    }

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'ENGINEER')")
    public List<ConnectorStatusResponse> getActiveConnectors() {
        List<ConnectorStatus> connectorStatusList =  connectorStatusRepository.findAll(
                TenantSecurityUtil.tenantScopedSpec((root, query, cb) ->
                        cb.not(root.get("status").in(
                                ConnectorOperationalStatus.Available,
                                ConnectorOperationalStatus.Unavailable,
                                ConnectorOperationalStatus.Faulted
                        ))
                )
        );
        return ConnectorMapper.INSTANCE.connectorStatusListToConnectorStatusResponseList(connectorStatusList);
    }

    @Override
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'ENGINEER')")
    public List<ConnectorStatusResponse> getAllConnectorStatuses() {
        return ConnectorMapper.INSTANCE.connectorStatusListToConnectorStatusResponseList(findVisibleConnectorStatuses());
    }

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'ENGINEER')")
    public List<ConnectorStatusResponse> getConnectorsByChargerId(String chargerId) {
        List<ConnectorStatus> connectors = connectorStatusRepository.findAll(
                TenantSecurityUtil.tenantScopedSpec((root, query, cb) -> cb.equal(root.get("chargerId"), chargerId))
        );
        return ConnectorMapper.INSTANCE.connectorStatusListToConnectorStatusResponseList(connectors);
    }

    private Optional<ConnectorStatus> findVisibleConnectorStatus(String chargerId, Integer connectorId) {
        return connectorStatusRepository.findOne(
                TenantSecurityUtil.tenantScopedSpec((root, query, cb) ->
                        cb.and(
                                cb.equal(root.get("chargerId"), chargerId),
                                cb.equal(root.get("connectorId"), connectorId)
                        )
                )
        );
    }

    private List<ConnectorStatus> findVisibleConnectorStatuses() {
        return connectorStatusRepository.findAll(TenantSecurityUtil.tenantScopedSpec(null));
    }

    private ConnectorStatus buildConnectorStatus(ConnectorRequest connectorRequest, Long companyId) {
        Long siteId = resolveChargerSiteId(connectorRequest.getChargerId());
        return ConnectorStatus.builder()
                .companyId(companyId != null ? companyId : 0L)
                .siteId(siteId)
                .chargerId(connectorRequest.getChargerId())
                .connectorId(connectorRequest.getConnectorId())
                .status(ConnectorOperationalStatus.Available)
                .errorCode(OcppErrorCode.NoError)
                .build();
    }

    private Long resolveChargerSiteId(String chargerId) {
        if (chargerId == null) {
            return null;
        }
        return chargerRepository.findById(chargerId)
                .map(Charger::getSiteId)
                .orElse(null);
    }

    private Long resolveChargerCompanyId(String chargerId) {
        if (chargerId == null) {
            return null;
        }
        return chargerRepository.findById(chargerId)
                .map(Charger::getCompanyId)
                .orElse(null);
    }
}
