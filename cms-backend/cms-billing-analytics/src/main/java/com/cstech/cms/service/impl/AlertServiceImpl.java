package com.cstech.cms.service.impl;

import com.cstech.cms.context.TenantContext;
import com.cstech.cms.entity.Alert;
import com.cstech.cms.entity.Charger;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.exception.ResourceNotFoundException;
import com.cstech.cms.mapper.AlertMapper;
import com.cstech.cms.repository.AlertRepository;
import com.cstech.cms.repository.ChargerRepository;
import com.cstech.cms.repository.SiteRepository;
import com.cstech.cms.repository.TransactionRepository;
import com.cstech.cms.request.AlertFilterRequest;
import com.cstech.cms.request.AlertRequest;
import com.cstech.cms.response.AlertResponse;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.service.AlertService;
import com.cstech.cms.utility.TenantSecurityUtil;
import com.cstech.cms.utility.AlertSpecificationUtil;
import com.cstech.cms.utility.CommonPageUtil;
import com.cstech.cms.utility.CsvExportUtil;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

@Service
@Slf4j
public class AlertServiceImpl implements AlertService {

    private static final Map<String, String> SORT_FIELD_MAPPING = Map.ofEntries(
            Map.entry("id", "id"),
            Map.entry("chargerId", "chargerId"),
            Map.entry("connectorId", "connectorId"),
            Map.entry("transactionId", "transactionId"),
            Map.entry("type", "type"),
            Map.entry("severity", "severity"),
            Map.entry("resolved", "resolved"),
            Map.entry("createdAt", "createdAt"),
            Map.entry("resolvedAt", "resolvedAt")
    );

    private final AlertRepository alertRepository;
    private final ChargerRepository chargerRepository;
    private final TransactionRepository transactionRepository;
    private final SiteRepository siteRepository;

    public AlertServiceImpl(AlertRepository alertRepository, 
                            ChargerRepository chargerRepository, 
                            TransactionRepository transactionRepository,
                            SiteRepository siteRepository) {
        this.alertRepository = alertRepository;
        this.chargerRepository = chargerRepository;
        this.transactionRepository = transactionRepository;
        this.siteRepository = siteRepository;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public AlertResponse raise(AlertRequest alertRequest) {
        Alert alert = AlertMapper.Instance.alertRequestToAlertEntity(alertRequest);
        alert.setCreatedAt(LocalDateTime.now());
        alert.setCompanyId(resolveAlertCompanyId(alertRequest));
        alert.setSiteId(resolveAlertSiteId(alertRequest));

        if (alert.getCompanyId() == null) {
            throw new CustomException(HttpStatus.FORBIDDEN, "Tenant context is required");
        }

        if (alertRequest.getTransactionId() != null && alertRequest.getCustomerName() == null) {
            transactionRepository.findByTransactionId(alertRequest.getTransactionId())
                    .ifPresent(tx -> alertRequest.setCustomerName(tx.getCustomerName()));
        }

        Alert saved = alertRepository.save(alert);
        alertRequest.setCompanyId(saved.getCompanyId());
        
        return mapToAlertResponse(saved);
    }

    @Transactional
    public void resolve(Long alertId, String reason) {
        Alert alert = findVisibleAlert(alertId)
                .orElseThrow(() -> new ResourceNotFoundException("Alert not found with id " + alertId));
        if (alert.isResolved()) return;

        LocalDateTime now = LocalDateTime.now();

        alert.setResolved(true);
        alert.setResolvedAt(now);
        alert.setResolvedReason(reason != null ? reason : "Manual resolve");

        alertRepository.save(alert);
    }

    public List<AlertResponse> activeAlerts() {
        return alertRepository.findAll(
                        TenantSecurityUtil.tenantScopedSpec((root, query, cb) -> cb.isFalse(root.get("resolved"))),
                        Sort.by(Sort.Direction.DESC, "createdAt")
                ).stream()
                .map(this::mapToAlertResponse)
                .toList();
    }

    public List<AlertResponse> resolvedAlerts() {
        return alertRepository.findAll(
                        TenantSecurityUtil.tenantScopedSpec((root, query, cb) -> cb.isTrue(root.get("resolved"))),
                        Sort.by(Sort.Direction.DESC, "resolvedAt")
                ).stream()
                .map(this::mapToAlertResponse)
                .toList();
    }

    public List<AlertResponse> allAlerts() {
        return alertRepository.findAll(
                        TenantSecurityUtil.tenantScopedSpec(null),
                        Sort.by(Sort.Direction.DESC, "createdAt")
                ).stream()
                .map(this::mapToAlertResponse)
                .toList();
    }

    public List<AlertResponse> chargerAlerts(String chargerId) {
        validateChargerId(chargerId);
        findVisibleCharger(chargerId)
                .orElseThrow(()-> new ResourceNotFoundException("Charger does not exist with id " + chargerId));
        List<Alert> alert = TenantSecurityUtil.isGlobalSuperAdmin()
                ? alertRepository.findByChargerIdAndResolvedFalse(chargerId)
                : alertRepository.findByChargerIdAndResolvedFalseAndCompanyId(chargerId, TenantSecurityUtil.currentCompanyIdOrFail());
        return alert.stream()
                .map(this::mapToAlertResponse)
                .toList();
    }

    public PageResponse<AlertResponse> searchResolvedChargerAlerts(String chargerId, AlertFilterRequest req) {
        validateChargerId(chargerId);
        findVisibleCharger(chargerId)
                .orElseThrow(() -> new ResourceNotFoundException("Charger does not exist with id " + chargerId));

        AlertFilterRequest filter = req == null ? new AlertFilterRequest() : req;
        filter.setChargerId(chargerId);
        filter.setResolved(true);

        String requestedSortBy = (filter.getSortBy() == null || filter.getSortBy().isBlank())
                ? "resolvedAt"
                : filter.getSortBy().trim();
        String sortBy = SORT_FIELD_MAPPING.get(requestedSortBy);

        if (sortBy == null) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "Unsupported sortBy value: " + requestedSortBy);
        }

        Pageable pageable = CommonPageUtil.buildPageable(
                filter.getPage(),
                filter.getSize(),
                sortBy,
                filter.getSortDirection() == null ? null : filter.getSortDirection().trim().toUpperCase(Locale.ROOT),
                "resolvedAt",
                "id",
                Sort.Direction.DESC
        );

        Page<Alert> page = alertRepository.findAll(
                TenantSecurityUtil.tenantScopedSpec(AlertSpecificationUtil.build(filter)),
                pageable
        );

        return CommonPageUtil.toPageResponse(page, this::mapToAlertResponse);
    }

    @Transactional
    public int autoResolveForCharger(String chargerId, String reason) {
        validateChargerId(chargerId);
        findVisibleCharger(chargerId).orElseThrow(()-> new ResourceNotFoundException("Charger does not exist with id: " + chargerId));
        List<Alert> openAlerts = TenantSecurityUtil.isGlobalSuperAdmin()
                ? alertRepository.findByChargerIdAndResolvedFalse(chargerId)
                : alertRepository.findByChargerIdAndResolvedFalseAndCompanyId(chargerId, TenantSecurityUtil.currentCompanyIdOrFail());

        LocalDateTime now = LocalDateTime.now();
        String resolvedReason = (reason == null || reason.isBlank()) ? "Bulk resolve" : reason;

        for (Alert alert : openAlerts) {
            alert.setResolved(true);
            alert.setResolvedAt(now);
            alert.setResolvedReason(resolvedReason);
        }
        alertRepository.saveAll(openAlerts);
        return openAlerts.size();
    }

    @Override
    public PageResponse<AlertResponse> searchAlerts(AlertFilterRequest req) {
        String requestedSortBy = (req.getSortBy() == null || req.getSortBy().isBlank())
                ? "createdAt"
                : req.getSortBy().trim();
        String sortBy = SORT_FIELD_MAPPING.get(requestedSortBy);

        if (sortBy == null) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "Unsupported sortBy value: " + requestedSortBy);
        }

        Pageable pageable = CommonPageUtil.buildPageable(
                req.getPage(),
                req.getSize(),
                sortBy,
                req.getSortDirection() == null ? null : req.getSortDirection().trim().toUpperCase(Locale.ROOT),
                "createdAt",
                "id",
                Sort.Direction.DESC
        );

        Page<Alert> page = alertRepository.findAll(
                TenantSecurityUtil.tenantScopedSpec(AlertSpecificationUtil.build(req)),
                pageable
        );

        return CommonPageUtil.toPageResponse(page, this::mapToAlertResponse);
    }

    @Override
    public void exportAlerts(AlertFilterRequest req, HttpServletResponse response) throws IOException {
        String requestedSortBy = (req.getSortBy() == null || req.getSortBy().isBlank())
                ? "createdAt"
                : req.getSortBy().trim();
        String sortBy = SORT_FIELD_MAPPING.getOrDefault(requestedSortBy, "createdAt");

        Sort sort = Sort.by(
                req.getSortDirection() != null && req.getSortDirection().equalsIgnoreCase("ASC")
                        ? Sort.Direction.ASC : Sort.Direction.DESC,
                sortBy
        );

        List<CsvExportUtil.CsvColumn<AlertResponse>> columns = List.of(
                new CsvExportUtil.CsvColumn<>("Charger ID", AlertResponse::getChargerId),
                new CsvExportUtil.CsvColumn<>("Site Name", AlertResponse::getSiteName),
                new CsvExportUtil.CsvColumn<>("Connector ID", AlertResponse::getConnectorId),
                new CsvExportUtil.CsvColumn<>("Transaction ID", AlertResponse::getTransactionId),
                new CsvExportUtil.CsvColumn<>("Type", res -> res.getType() != null ? res.getType().name() : ""),
                new CsvExportUtil.CsvColumn<>("Severity", res -> res.getSeverity() != null ? res.getSeverity().name() : ""),
                new CsvExportUtil.CsvColumn<>("Message", AlertResponse::getMessage),
                new CsvExportUtil.CsvColumn<>("Status", res -> res.isResolved() ? "Resolved" : "Open"),
                new CsvExportUtil.CsvColumn<>("Created At", AlertResponse::getCreatedAt),
                new CsvExportUtil.CsvColumn<>("Resolved At", AlertResponse::getResolvedAt)
        );

        CsvExportUtil.exportFiltered(
                response,
                "alerts_export.csv",
                columns,
                alertRepository,
                TenantSecurityUtil.tenantScopedSpec(AlertSpecificationUtil.build(req)),
                sort,
                this::mapToAlertResponse
        );
    }

    private AlertResponse mapToAlertResponse(Alert alert) {
        AlertResponse response = AlertMapper.Instance.alertEntityToAlertResponse(alert);
        if (alert.getSiteId() != null) {
            siteRepository.findById(alert.getSiteId())
                    .ifPresent(site -> response.setSiteName(site.getSiteName()));
        }
        return response;
    }

    private void validateChargerId(String chargerId) {
        if (chargerId == null || chargerId.isBlank()) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "Charger ID must not be blank");
        }
    }

    private Long resolveAlertCompanyId(AlertRequest alertRequest) {
        Long currentTenant = TenantContext.getCurrentTenant();
        if (currentTenant != null) {
            return currentTenant;
        }

        if (alertRequest.getChargerId() != null) {
            return findVisibleCharger(alertRequest.getChargerId())
                    .map(Charger::getCompanyId)
                    .orElse(null);
        }

        return null;
    }

    private Long resolveAlertSiteId(AlertRequest alertRequest) {
        if (alertRequest.getChargerId() == null) {
            return null;
        }

        return findVisibleCharger(alertRequest.getChargerId())
                .map(Charger::getSiteId)
                .orElse(null);
    }

    private Optional<Alert> findVisibleAlert(Long alertId) {
        if (TenantSecurityUtil.isGlobalSuperAdmin()) {
            return alertRepository.findById(alertId);
        }
        return alertRepository.findByIdAndCompanyId(alertId, TenantSecurityUtil.currentCompanyIdOrFail());
    }

    private Optional<Charger> findVisibleCharger(String chargerId) {
        if (TenantSecurityUtil.isGlobalSuperAdmin()) {
            return chargerRepository.findById(chargerId);
        }
        return chargerRepository.findByIdAndCompanyId(chargerId, TenantSecurityUtil.currentCompanyIdOrFail());
    }
}
