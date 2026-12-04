package com.cstech.cms.service;

import com.cstech.cms.context.TenantContext;
import com.cstech.cms.dto.charger.ChargerActivityResponse;
import com.cstech.cms.entity.OcppMessageLog;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.repository.ChargerRepository;
import com.cstech.cms.repository.OcppMessageLogRepository;
import com.cstech.cms.request.OcppMessageLogFilterRequest;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.utility.CommonPageUtil;
import com.cstech.cms.utility.OcppMessageLogSpecificationUtil;
import com.cstech.cms.utility.CsvExportUtil;
import com.cstech.cms.utility.TenantSecurityUtil;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class OcppMessageLogQueryService {

    private static final Map<String, String> SORT_FIELD_MAPPING = Map.ofEntries(
            Map.entry("id", "id"),
            Map.entry("chargerId", "chargerId"),
            Map.entry("connectorId", "connectorId"),
            Map.entry("transactionId", "transactionId"),
            Map.entry("messageType", "messageType"),
            Map.entry("direction", "direction"),
            Map.entry("createdAt", "createdAt")
    );

    private final OcppMessageLogRepository ocppMessageLogRepository;
    private final ChargerRepository chargerRepository;

    public OcppMessageLogQueryService(OcppMessageLogRepository ocppMessageLogRepository, ChargerRepository chargerRepository) {
        this.ocppMessageLogRepository = ocppMessageLogRepository;
        this.chargerRepository = chargerRepository;
    }

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT', 'ENGINEER')")
    public List<OcppMessageLog> getLogsByCharger(String chargerId) {
        if (chargerId == null || chargerId.trim().isEmpty()) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "Charger ID is required");
        }

        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? null : TenantSecurityUtil.currentCompanyIdOrFail();
        Long siteId = TenantContext.getCurrentSite();

        boolean chargerExists;
        if (TenantSecurityUtil.isGlobalSuperAdmin()) {
            chargerExists = siteId != null 
                ? chargerRepository.findByIdAndSiteId(chargerId, siteId).isPresent()
                : chargerRepository.existsById(chargerId);
        } else {
            chargerExists = siteId != null
                ? chargerRepository.findByIdAndCompanyIdAndSiteId(chargerId, companyId, siteId).isPresent()
                : chargerRepository.existsByIdAndCompanyId(chargerId, companyId);
        }

        if (!chargerExists) {
            throw new CustomException(HttpStatus.NOT_FOUND, "Charger not found with ID: " + chargerId);
        }

        if (TenantSecurityUtil.isGlobalSuperAdmin()) {
            return siteId != null
                ? ocppMessageLogRepository.findByChargerIdAndSiteIdOrderByCreatedAtDesc(chargerId, siteId)
                : ocppMessageLogRepository.findByChargerIdOrderByCreatedAtDesc(chargerId);
        } else {
            return siteId != null
                ? ocppMessageLogRepository.findByChargerIdAndSiteIdOrderByCreatedAtDesc(chargerId, siteId)
                : ocppMessageLogRepository.findByChargerIdAndCompanyIdOrderByCreatedAtDesc(chargerId, companyId);
        }
    }

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT', 'ENGINEER')")
    public List<OcppMessageLog> getLogsByConnector(String chargerId, Integer connectorId) {
        if (chargerId == null || chargerId.trim().isEmpty()) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "Charger ID is required");
        }

        if (connectorId == null) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "Connector ID is required");
        }

        boolean chargerExists = TenantSecurityUtil.isGlobalSuperAdmin()
                ? chargerRepository.existsById(chargerId)
                : chargerRepository.existsByIdAndCompanyId(chargerId, TenantSecurityUtil.currentCompanyIdOrFail());
        if (!chargerExists) {
            throw new CustomException(HttpStatus.NOT_FOUND, "Charger not found with ID: " + chargerId);
        }

        return TenantSecurityUtil.isGlobalSuperAdmin()
                ? ocppMessageLogRepository.findByChargerIdAndConnectorIdOrderByCreatedAtDesc(chargerId, connectorId)
                : ocppMessageLogRepository.findByChargerIdAndConnectorIdAndCompanyIdOrderByCreatedAtDesc(chargerId, connectorId, TenantSecurityUtil.currentCompanyIdOrFail());
    }

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT', 'ENGINEER')")
    public List<OcppMessageLog> getLogsByTransaction(Integer transactionId) {
        if (transactionId == null) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "Transaction ID is required");
        }

        return TenantSecurityUtil.isGlobalSuperAdmin()
                ? ocppMessageLogRepository.findByTransactionIdOrderByCreatedAtDesc(transactionId)
                : ocppMessageLogRepository.findByTransactionIdAndCompanyIdOrderByCreatedAtDesc(transactionId, TenantSecurityUtil.currentCompanyIdOrFail());
    }

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT', 'ENGINEER')")
    public List<OcppMessageLog> getLogsByCurrentSite() {
        return ocppMessageLogRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
    }

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT', 'ENGINEER')")
    public PageResponse<ChargerActivityResponse> searchLogs(OcppMessageLogFilterRequest req) {
        String requestedSortBy = (req.getSortBy() == null || req.getSortBy().isBlank())
                ? "createdAt"
                : req.getSortBy().trim();
        String sortBy = SORT_FIELD_MAPPING.getOrDefault(requestedSortBy, "createdAt");

        Pageable pageable = CommonPageUtil.buildPageable(
                req.getPage(),
                req.getSize(),
                sortBy,
                req.getSortDirection() == null ? null : req.getSortDirection().trim().toUpperCase(Locale.ROOT),
                "createdAt",
                "id",
                Sort.Direction.DESC
        );

        Page<OcppMessageLog> page = ocppMessageLogRepository.findAll(
                TenantSecurityUtil.tenantScopedSpec(OcppMessageLogSpecificationUtil.build(req)),
                pageable
        );

        List<ChargerActivityResponse> content = page.getContent().stream()
                .map(log -> ChargerActivityResponse.builder()
                        .messageType(log.getMessageType())
                        .direction(log.getDirection())
                        .requestPayload(log.getRequestPayload())
                        .responsePayload(log.getResponsePayload())
                        .timestamp(log.getCreatedAt())
                        .transactionId(log.getTransactionId())
                        .connectorId(log.getConnectorId())
                        .build())
                .toList();

        return PageResponse.<ChargerActivityResponse>builder()
                .content(content)
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .build();
    }

    public void exportLogs(OcppMessageLogFilterRequest req, HttpServletResponse response) throws IOException {
        String requestedSortBy = (req.getSortBy() == null || req.getSortBy().isBlank())
                ? "createdAt"
                : req.getSortBy().trim();
        String sortBy = SORT_FIELD_MAPPING.getOrDefault(requestedSortBy, "createdAt");

        Sort sort = Sort.by(
                req.getSortDirection() != null && req.getSortDirection().equalsIgnoreCase("ASC")
                        ? Sort.Direction.ASC : Sort.Direction.DESC,
                sortBy
        );

        List<CsvExportUtil.CsvColumn<OcppMessageLog>> columns = List.of(
                new CsvExportUtil.CsvColumn<>("Log ID", OcppMessageLog::getId),
                new CsvExportUtil.CsvColumn<>("Charger ID", OcppMessageLog::getChargerId),
                new CsvExportUtil.CsvColumn<>("Connector ID", OcppMessageLog::getConnectorId),
                new CsvExportUtil.CsvColumn<>("Transaction ID", OcppMessageLog::getTransactionId),
                new CsvExportUtil.CsvColumn<>("Message Type", OcppMessageLog::getMessageType),
                new CsvExportUtil.CsvColumn<>("Direction", OcppMessageLog::getDirection),
                new CsvExportUtil.CsvColumn<>("Request Payload", OcppMessageLog::getRequestPayload),
                new CsvExportUtil.CsvColumn<>("Response Payload", OcppMessageLog::getResponsePayload),
                new CsvExportUtil.CsvColumn<>("Timestamp", OcppMessageLog::getCreatedAt)
        );

        CsvExportUtil.exportFiltered(
                response,
                "ocpp_logs_export.csv",
                columns,
                ocppMessageLogRepository,
                TenantSecurityUtil.tenantScopedSpec(OcppMessageLogSpecificationUtil.build(req)),
                sort,
                Function -> Function // No DTO mapping needed if we export entity directly or use it as DTO
        );
    }
}
