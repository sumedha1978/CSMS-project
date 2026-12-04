package com.cstech.cms.service.impl;

import com.cstech.cms.dto.charger.ChargerCreateRequest;
import com.cstech.cms.dto.charger.ChargerFullStatusResponse;
import com.cstech.cms.dto.charger.ChargerResponse;
import com.cstech.cms.dto.charger.ChargerSearchResponse;
import com.cstech.cms.dto.charger.ChargerUpdateRequest;
import com.cstech.cms.dto.connector.ConnectorStatusResponse;
import com.cstech.cms.request.ChargerFilterRequest;
import com.cstech.cms.entity.Charger;
import com.cstech.cms.entity.Site;
import com.cstech.cms.enums.ChargerState;
import com.cstech.cms.enums.ConnectionStatus;
import com.cstech.cms.enums.ConnectorOperationalStatus;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.mapper.ChargerMapper;
import com.cstech.cms.repository.ChargerRepository;
import com.cstech.cms.repository.SiteRepository;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.service.ChargerService;
import com.cstech.cms.service.ChargerStateService;
import com.cstech.cms.service.ConnectorStatusService;
import com.cstech.cms.utility.CommonPageUtil;
import com.cstech.cms.utility.ChargerSpecificationUtil;
import com.cstech.cms.utility.CsvExportUtil;
import com.cstech.cms.utility.TenantSecurityUtil;
import com.cstech.cms.context.TenantContext;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.Locale;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
public class ChargerServiceImpl implements ChargerService {

    private static final Map<String, String> SORT_FIELD_MAPPING = Map.ofEntries(
            Map.entry("id", "id"),
            Map.entry("vendor", "vendor"),
            Map.entry("model", "model"),
            Map.entry("state", "state"),
            Map.entry("connectionStatus", "connectionStatus"),
            Map.entry("enabled", "enabled"),
            Map.entry("registered", "registered"),
            Map.entry("lastHeartbeat", "lastHeartbeat")
    );

    private final ChargerRepository chargerRepository;
    private final SiteRepository siteRepository;
    private final ChargerStateService chargerStateService;
    private final ConnectorStatusService connectorStatusService;

    public ChargerServiceImpl(ChargerRepository chargerRepository, SiteRepository siteRepository, ChargerStateService chargerStateService, ConnectorStatusService connectorStatusService) {
        this.chargerRepository = chargerRepository;
        this.siteRepository = siteRepository;
        this.chargerStateService = chargerStateService;
        this.connectorStatusService = connectorStatusService;
    }

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN')")
    @Caching(evict = {
            @CacheEvict(value = "chargers_list", allEntries = true)
    })
    public ChargerResponse register(ChargerCreateRequest chargerCreateRequest) {
        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? chargerCreateRequest.getCompanyId() : TenantSecurityUtil.currentCompanyIdOrFail();
        if (companyId == null) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "companyId is required when SUPER_ADMIN registers a charger");
        }
        Long siteId = chargerCreateRequest.getSiteId();
        if (siteId == null) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "siteId is required when registering a charger");
        }

        Site site = resolveVisibleSite(companyId, siteId);

        if (chargerRepository.existsById(chargerCreateRequest.getChargerId())) {
            throw new CustomException(HttpStatus.CONFLICT, "Charger already exists");
        }

        Charger charger = Charger.builder()
                .id(chargerCreateRequest.getChargerId())
                .companyId(companyId)
                .siteId(site.getId())
                .vendor(chargerCreateRequest.getVendor())
                .model(chargerCreateRequest.getModel())
                .registered(true)
                .enabled(chargerCreateRequest.getEnabled())
                .chargerPointSerialNumber(chargerCreateRequest.getChargePointSerialNumber())
                .iccid(chargerCreateRequest.getIccid())
                .capacityKw(chargerCreateRequest.getCapacityKw())
                .authToken(UUID.randomUUID().toString())
                .state(ChargerState.OFFLINE)
                .connectionStatus(ConnectionStatus.OFFLINE)
                .bootAccepted(false)
                .build();

        return ChargerMapper.INSTANCE.chargerEntityToChargerResponse(chargerRepository.save(charger));
    }

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN')")
    @Caching(evict = {
            @CacheEvict(value = "chargers", key = "T(com.cstech.cms.context.TenantContext).getCurrentTenant() + ':' + T(com.cstech.cms.context.TenantContext).getCurrentSite() + ':' + #chargerId"),
            @CacheEvict(value = "chargers_list", allEntries = true)
    })
    public ChargerResponse update(String chargerId, ChargerUpdateRequest chargerUpdateRequest) {

        Charger charger = findVisibleCharger(chargerId)
                .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, "Charger not found"));

        Long targetCompanyId = resolveTargetCompanyId(charger, chargerUpdateRequest);
        Long targetSiteId = resolveTargetSiteId(charger, chargerUpdateRequest, targetCompanyId);

        Charger updatedCharger = charger.toBuilder()
                .companyId(targetCompanyId)
                .siteId(targetSiteId)
                .enabled(chargerUpdateRequest.getEnabled() != null ? chargerUpdateRequest.getEnabled() : charger.getEnabled())
                .vendor(chargerUpdateRequest.getVendor() != null ? chargerUpdateRequest.getVendor() : charger.getVendor())
                .model(chargerUpdateRequest.getModel() != null ? chargerUpdateRequest.getModel() : charger.getModel())
                .capacityKw(chargerUpdateRequest.getCapacityKw() != null ? chargerUpdateRequest.getCapacityKw() : charger.getCapacityKw())
                .build();

        return ChargerMapper.INSTANCE.chargerEntityToChargerResponse(chargerRepository.save(updatedCharger));
    }

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'ENGINEER')")
    @Cacheable(value = "chargers_list", key = "T(com.cstech.cms.context.TenantContext).getCurrentTenant() + ':' + T(com.cstech.cms.context.TenantContext).getCurrentSite() + ':all'")
    public List<ChargerResponse> getAll() {
        log.info("Fetching all chargers from DATABASE (Cache Miss)");
        List<Charger> chargers = chargerRepository.findAll(
                TenantSecurityUtil.tenantScopedSpec(null)
        );
        return ChargerMapper.INSTANCE.chargerEntityListToChargerResponseList(chargers);
    }

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'ENGINEER')")
    @Cacheable(value = "chargers", key = "T(com.cstech.cms.context.TenantContext).getCurrentTenant() + ':' + T(com.cstech.cms.context.TenantContext).getCurrentSite() + ':' + #chargerId")
    public ChargerResponse getById(String chargerId) {
         log.info("Fetching charger with ID: {} from DATABASE (Cache Miss)", chargerId);
         Charger charger = findVisibleCharger(chargerId)
                .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, "Charger not found"));
         return ChargerMapper.INSTANCE.chargerEntityToChargerResponse(charger);
    }



    @Transactional
    @Caching(evict = {
            @CacheEvict(value = "chargers", key = "T(com.cstech.cms.context.TenantContext).getCurrentTenant() + ':' + T(com.cstech.cms.context.TenantContext).getCurrentSite() + ':' + #chargerId"),
            @CacheEvict(value = "chargers_list", allEntries = true)
    })
    public void markOnline(String chargerId) {
        Charger charger = getOrFail(chargerId);
        charger.setConnectionStatus(ConnectionStatus.ONLINE);
        charger.setLastHeartbeat(LocalDateTime.now());
        
        // Save once and then recalculate
        chargerRepository.save(charger);
        chargerStateService.recalculateFromConnectors(chargerId);
    }


    @Transactional
    @Caching(evict = {
            @CacheEvict(value = "chargers", key = "T(com.cstech.cms.context.TenantContext).getCurrentTenant() + ':' + T(com.cstech.cms.context.TenantContext).getCurrentSite() + ':' + #chargerId"),
            @CacheEvict(value = "chargers_list", allEntries = true)
    })
    public void markOffline(String chargerId) {
        findVisibleCharger(chargerId).ifPresent(charger -> {
            charger.setConnectionStatus(ConnectionStatus.OFFLINE);
            charger.setState(ChargerState.OFFLINE);
            charger.setBootAccepted(false); // Reset on disconnect
            chargerRepository.save(charger);
            connectorStatusService.resetAllConnectors(chargerId, ConnectorOperationalStatus.Unavailable);
        });
    }



    @Transactional
    @Caching(evict = {
            @CacheEvict(value = "chargers", key = "T(com.cstech.cms.context.TenantContext).getCurrentTenant() + ':' + T(com.cstech.cms.context.TenantContext).getCurrentSite() + ':' + #chargerId"),
            @CacheEvict(value = "chargers_list", allEntries = true)
    })
    public void updateHeartbeat(String chargerId) {
        findVisibleCharger(chargerId).ifPresent(charger -> {
            charger.setLastHeartbeat(LocalDateTime.now());
            charger.setConnectionStatus(ConnectionStatus.ONLINE);
            chargerRepository.save(charger);
        });
    }


    public Charger getOrFail(String chargerId) {
        log.info("Fetching charger object with ID: {} from DATABASE (Cache Miss)", chargerId);
        return findVisibleCharger(chargerId)
                .orElseThrow(() ->
                        new IllegalStateException("Charger not found: " + chargerId));
    }


    public void updateBootInfo(
            String chargerId,
            String vendor,
            String model,
            String firmware,
            String serialNumber,
            String iccid
    ) {

        Charger charger = getOrFail(chargerId);

        Charger updatedCharger = charger.toBuilder()
                .vendor(vendor)
                .model(model)
                .firmwareVersion(firmware)
                .chargerPointSerialNumber(serialNumber)
                .iccid(iccid)
                .bootAccepted(true)
                .build();

        chargerRepository.save(updatedCharger);
    }


    public void markBootAccepted(String chargerId) {
        Charger charger = getOrFail(chargerId);
        charger.setBootAccepted(true);
        chargerRepository.save(charger);
    }

    public boolean isBootAccepted(String chargerId) {
        return findVisibleCharger(chargerId)
                .map(c -> Boolean.TRUE.equals(c.getBootAccepted()))
                .orElse(false);
    }


    public Page<ChargerSearchResponse> searchChargers(ChargerFilterRequest req) {

        String requestedSortBy = (req.getSortBy() == null || req.getSortBy().isBlank())
                ? "lastHeartbeat"
                : req.getSortBy().trim();
        String sortBy = SORT_FIELD_MAPPING.get(requestedSortBy);

        if (sortBy == null) {
            throw new CustomException(HttpStatus.BAD_REQUEST,
                    "Unsupported sortBy value: " + requestedSortBy);
        }

        Pageable pageable = CommonPageUtil.buildPageable(
                req.getPage(),
                req.getPageSize(),
                sortBy,
                req.getSortDirection() == null ? null : req.getSortDirection().trim().toUpperCase(Locale.ROOT),
                "lastHeartbeat",
                "id",
                Sort.Direction.ASC
        );

        return chargerRepository.findAll(
                TenantSecurityUtil.tenantScopedSpec(ChargerSpecificationUtil.build(req)),
                pageable
        ).map(ChargerMapper.INSTANCE::chargerEntityToChargerSearchResponse);
    }


    @Override
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'ENGINEER')")
    public ChargerFullStatusResponse getChargerStatusWithConnectorsStatus(String chargerId) {
        ChargerResponse charger = getById(chargerId);
        List<ConnectorStatusResponse> connectors = connectorStatusService.getConnectorsByChargerId(chargerId);

        return ChargerFullStatusResponse.builder()
                .charger(charger)
                .connectors(connectors)
                .build();
    }

    @Override
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'ENGINEER')")
    public List<ChargerFullStatusResponse> getAllChargersStatusesWithConnectorsStatus() {
        List<ChargerResponse> chargers = getAll();
        List<ConnectorStatusResponse> allConnectors = connectorStatusService.getAllConnectorStatuses();

        Map<String, List<ConnectorStatusResponse>> connectorsByCharger = allConnectors.stream()
                .collect(Collectors.groupingBy(ConnectorStatusResponse::getChargerId));

        return chargers.stream()
                .map(charger -> ChargerFullStatusResponse.builder()
                        .charger(charger)
                        .connectors(connectorsByCharger.getOrDefault(charger.getChargerId(), List.of()))
                        .build())
                .collect(Collectors.toList());
    }

    @Override
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'ENGINEER')")
    public PageResponse<ChargerFullStatusResponse> getFilteredChargersStatusesWithConnectorsStatus(ChargerFilterRequest req) {

        String requestedSortBy = (req.getSortBy() == null || req.getSortBy().isBlank())
                ? "lastHeartbeat"
                : req.getSortBy().trim();
        String sortBy = SORT_FIELD_MAPPING.get(requestedSortBy);

        if (sortBy == null) {
            throw new CustomException(HttpStatus.BAD_REQUEST,
                    "Unsupported sortBy value: " + requestedSortBy);
        }

        Pageable pageable = CommonPageUtil.buildPageable(
                req.getPage(),
                req.getPageSize(),
                sortBy,
                req.getSortDirection() == null ? null : req.getSortDirection().trim().toUpperCase(Locale.ROOT),
                "lastHeartbeat",
                "id",
                Sort.Direction.ASC
        );

        Page<Charger> chargerPage = chargerRepository.findAll(
                TenantSecurityUtil.tenantScopedSpec(ChargerSpecificationUtil.build(req)),
                pageable
        );

        List<ConnectorStatusResponse> allConnectors = connectorStatusService.getAllConnectorStatuses();
        Map<String, List<ConnectorStatusResponse>> connectorsByCharger = allConnectors.stream()
                .collect(Collectors.groupingBy(ConnectorStatusResponse::getChargerId));

        Page<ChargerFullStatusResponse> responsePage = chargerPage.map(charger -> {
            ChargerResponse chargerResponse = ChargerMapper.INSTANCE.chargerEntityToChargerResponse(charger);
            return ChargerFullStatusResponse.builder()
                    .charger(chargerResponse)
                    .connectors(connectorsByCharger.getOrDefault(charger.getId(), List.of()))
                    .build();
        });

        return CommonPageUtil.toPageResponse(responsePage);
    }


    @Override
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'ENGINEER')")
    public void exportChargers(ChargerFilterRequest req, HttpServletResponse response) throws IOException {
        String requestedSortBy = (req.getSortBy() == null || req.getSortBy().isBlank())
                ? "lastHeartbeat"
                : req.getSortBy().trim();
        String sortBy = SORT_FIELD_MAPPING.getOrDefault(requestedSortBy, "lastHeartbeat");

        Sort sort = Sort.by(
                req.getSortDirection() != null && req.getSortDirection().equalsIgnoreCase("ASC")
                        ? Sort.Direction.ASC : Sort.Direction.DESC,
                sortBy
        );

        List<CsvExportUtil.CsvColumn<ChargerSearchResponse>> columns = List.of(
                new CsvExportUtil.CsvColumn<>("Charger ID", ChargerSearchResponse::getChargerId),
                new CsvExportUtil.CsvColumn<>("Vendor", ChargerSearchResponse::getVendor),
                new CsvExportUtil.CsvColumn<>("Model", ChargerSearchResponse::getModel),
                new CsvExportUtil.CsvColumn<>("State", ChargerSearchResponse::getState),
                new CsvExportUtil.CsvColumn<>("Connection Status", ChargerSearchResponse::getConnectionStatus),
                new CsvExportUtil.CsvColumn<>("Last Heartbeat", ChargerSearchResponse::getLastHeartbeat)
        );

        CsvExportUtil.exportFiltered(
                response,
                "chargers_export.csv",
                columns,
                chargerRepository,
                TenantSecurityUtil.tenantScopedSpec(ChargerSpecificationUtil.build(req)),
                sort,
                ChargerMapper.INSTANCE::chargerEntityToChargerSearchResponse
        );
    }

    @Override
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'ENGINEER')")
    @Cacheable(value = "chargers_list", key = "T(com.cstech.cms.context.TenantContext).getCurrentTenant() + ':' + #siteId + ':all'")
    public List<ChargerResponse> getChargersBySiteId(Long siteId) {
        log.info("Fetching chargers for site ID: {} from DATABASE", siteId);
        List<Charger> chargers = chargerRepository.findAll(
                TenantSecurityUtil.tenantScopedSpec((root, query, cb) -> cb.equal(root.get("siteId"), siteId))
        );
        return ChargerMapper.INSTANCE.chargerEntityListToChargerResponseList(chargers);
    }

    @Override
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'ENGINEER')")
    public List<ChargerFullStatusResponse> getChargersFullStatusBySiteId(Long siteId) {
        List<ChargerResponse> chargers = getChargersBySiteId(siteId);
        List<ConnectorStatusResponse> allConnectors = connectorStatusService.getAllConnectorStatuses();

        Map<String, List<ConnectorStatusResponse>> connectorsByCharger = allConnectors.stream()
                .collect(Collectors.groupingBy(ConnectorStatusResponse::getChargerId));

        return chargers.stream()
                .map(charger -> ChargerFullStatusResponse.builder()
                        .charger(charger)
                        .connectors(connectorsByCharger.getOrDefault(charger.getChargerId(), List.of()))
                        .build())
                .collect(Collectors.toList());
    }

    private java.util.Optional<Charger> findVisibleCharger(String chargerId) {
        return chargerRepository.findOne(
                TenantSecurityUtil.tenantScopedSpec((root, query, cb) -> cb.equal(root.get("id"), chargerId))
        );
    }

    private Site resolveVisibleSite(Long companyId, Long siteId) {
        if (TenantSecurityUtil.isGlobalSuperAdmin()) {
            return siteRepository.findByIdAndIsDeletedFalse(siteId)
                    .filter(site -> companyId.equals(site.getCompanyId()))
                    .orElseThrow(() -> new CustomException(HttpStatus.BAD_REQUEST, "Site does not belong to the selected company"));
        }

        return siteRepository.findByIdAndCompanyIdAndIsDeletedFalse(siteId, companyId)
                .orElseThrow(() -> new CustomException(HttpStatus.BAD_REQUEST, "Site not found for the current company"));
    }

    private Long resolveTargetCompanyId(Charger charger, ChargerUpdateRequest request) {
        if (TenantSecurityUtil.isGlobalSuperAdmin()) {
            return request.getCompanyId() != null ? request.getCompanyId() : charger.getCompanyId();
        }

        if (request.getCompanyId() != null && !request.getCompanyId().equals(TenantSecurityUtil.currentCompanyIdOrFail())) {
            throw new CustomException(HttpStatus.FORBIDDEN, "Cannot move charger to another company");
        }

        return TenantSecurityUtil.currentCompanyIdOrFail();
    }

    private Long resolveTargetSiteId(Charger charger, ChargerUpdateRequest request, Long targetCompanyId) {
        Long targetSiteId = request.getSiteId() != null ? request.getSiteId() : charger.getSiteId();

        if (targetSiteId == null) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "siteId is required for charger");
        }

        resolveVisibleSite(targetCompanyId, targetSiteId);
        return targetSiteId;
    }
}
