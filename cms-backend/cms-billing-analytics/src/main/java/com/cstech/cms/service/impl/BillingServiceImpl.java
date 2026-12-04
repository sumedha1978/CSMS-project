package com.cstech.cms.service.impl;

import com.cstech.cms.dto.billing.CustomerBillingHistoryResponse;
import com.cstech.cms.dto.billing.InvoiceResponse;
import com.cstech.cms.dto.customer.CustomerResponse;
import com.cstech.cms.entity.BillingRecord;
import com.cstech.cms.entity.ChargingTransaction;
import com.cstech.cms.entity.PricingSnapshot;
import com.cstech.cms.enums.BillingStatus;
import com.cstech.cms.enums.TransactionState;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.exception.ResourceNotFoundException;
import com.cstech.cms.mapper.BillingMapper;
import com.cstech.cms.repository.BillingRepository;
import com.cstech.cms.repository.SiteRepository;
import com.cstech.cms.repository.TransactionRepository;
import com.cstech.cms.response.BillingRecordResponse;
import com.cstech.cms.service.BillingService;
import com.cstech.cms.request.BillingFilterRequest;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.utility.CommonPageUtil;
import com.cstech.cms.utility.BillingSpecificationUtil;
import com.cstech.cms.utility.CsvExportUtil;
import com.cstech.cms.utility.TenantSecurityUtil;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

@Slf4j
@Service
public class BillingServiceImpl implements BillingService {

    private static final Map<String, String> SORT_FIELD_MAPPING = Map.ofEntries(
            Map.entry("id", "id"),
            Map.entry("transactionId", "transactionId"),
            Map.entry("customerId", "customerId"),
            Map.entry("billedAt", "billedAt"),
            Map.entry("totalAmount", "totalAmount"),
            Map.entry("energyKwh", "energyKwh"),
            Map.entry("status", "status")
    );

    private final TransactionRepository transactionRepository;
    private final BillingRepository billingRepository;
    private final BillingMapper billingMapper;
    private final SiteRepository siteRepository;
    private final com.cstech.cms.repository.PricingSnapshotRepository pricingSnapshotRepository;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${billing.tax.strategy:NONE}")
    private String taxStrategy;

    @Value("${billing.tax.rate-percent:0}")
    private BigDecimal taxRatePercent;

    @Value("${core.service.url:http://localhost:8087}")
    private String coreServiceUrl;

    public BillingServiceImpl(
            TransactionRepository transactionRepository,
            BillingRepository billingRepository,
            BillingMapper billingMapper,
            SiteRepository siteRepository,
            com.cstech.cms.repository.PricingSnapshotRepository pricingSnapshotRepository,
            RestTemplate restTemplate,
            ObjectMapper objectMapper) {
        this.transactionRepository = transactionRepository;
        this.billingRepository = billingRepository;
        this.billingMapper = billingMapper;
        this.siteRepository = siteRepository;
        this.pricingSnapshotRepository = pricingSnapshotRepository;
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
    }

    private CustomerResponse getCustomerDetails(Long customerId) {
        try {
            String url = coreServiceUrl + "/api/customers/" + customerId;
            HttpHeaders headers = new HttpHeaders();
            String authHeader = getAuthorizationHeader();
            if (authHeader != null) {
                headers.set("Authorization", authHeader);
            }
            HttpEntity<Void> entity = new HttpEntity<>(headers);
            ResponseEntity<JsonNode> response = restTemplate.exchange(url, HttpMethod.GET, entity, JsonNode.class);
            if (response.getBody() != null && response.getBody().has("data")) {
                return objectMapper.treeToValue(response.getBody().get("data"), CustomerResponse.class);
            }
        } catch (Exception e) {
            log.error("Failed to fetch customer details from cms-core for customerId: {}", customerId, e);
        }
        return null;
    }

    private String getAuthorizationHeader() {
        try {
            ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attrs != null) {
                return attrs.getRequest().getHeader("Authorization");
            }
        } catch (Exception e) {
            log.warn("Failed to get Authorization header from RequestContextHolder", e);
        }
        return null;
    }

    @Transactional
    public BillingRecordResponse generateBill(Integer transactionId) {

        Optional<BillingRecord> existingBill = findVisibleBillByTransactionId(transactionId);
        if (existingBill.isPresent()) {
            return mapToBillingRecordResponseWithCustomerName(existingBill.get());
        }

        ChargingTransaction tx = findVisibleTransaction(transactionId)
                .orElseThrow(() -> new IllegalStateException("Transaction not found"));

        if (tx.getState() != TransactionState.STOPPED && tx.getState() != TransactionState.COMPLETED) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "Transaction not completed yet");
        }

        if (tx.getEnergyConsumedKwh() == null) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "Energy not calculated");
        }

        if (tx.getEnergyConsumedKwh() <= 0) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "Energy must be positive for billing with transaction id " + transactionId);
        }

        BillingRecord billingRecord;
        try {
            PricingSnapshot pricingSnapshot = resolveVisiblePricingSnapshot(transactionId).orElse(null);
            BigDecimal finalRate = resolveFrozenRate(tx, transactionId);
            BigDecimal baseRate = pricingSnapshot == null ? null : resolveBaseRate(pricingSnapshot, transactionId);
            String pricingSource = pricingSnapshot == null ? null : pricingSnapshot.getPricingSource();
            Integer tariffPlanVersion = pricingSnapshot == null ? null : pricingSnapshot.getTariffPlanVersion();
            Long pricingSnapshotId = pricingSnapshot == null ? null : pricingSnapshot.getId();
            String currency = pricingSnapshot != null && pricingSnapshot.getCurrency() != null
                    ? pricingSnapshot.getCurrency()
                    : tx.getPricingCurrency() == null ? "INR" : tx.getPricingCurrency();
            BigDecimal energy = BigDecimal.valueOf(tx.getEnergyConsumedKwh());
            BigDecimal subtotal = energy.multiply(finalRate).setScale(2, RoundingMode.HALF_UP);
            BigDecimal taxAmount = calculateTaxAmount(subtotal);
            BigDecimal total = subtotal.add(taxAmount).setScale(2, RoundingMode.HALF_UP);

            billingRecord = billingRepository.findByTransactionId(transactionId)
                    .orElseGet(() -> billingRepository.save(BillingRecord.builder()
                            .companyId(tx.getCompanyId())
                            .pricingSnapshotId(pricingSnapshotId)
                            .siteId(tx.getSiteId())
                            .transactionId(transactionId)
                            .tariffPlanVersion(tariffPlanVersion)
                            .pricingSource(pricingSource)
                            .baseRatePerKwh(baseRate)
                            .customerId(tx.getCustomerId())
                            .energyKwh(energy)
                            .ratePerKwh(finalRate)
                            .subtotalAmount(subtotal)
                            .taxAmount(taxAmount)
                            .finalRatePerKwh(finalRate)
                            .totalAmount(total)
                            .currency(currency)
                            .billedAt(LocalDateTime.now())
                            .status(BillingStatus.GENERATED)
                            .build()));

            tx.setTotalAmount(total);
            transactionRepository.save(tx);
        } catch (DataIntegrityViolationException ex) {
            billingRecord = findVisibleBillByTransactionId(transactionId)
                    .orElseThrow(() -> ex);
        }
        return mapToBillingRecordResponseWithCustomerName(billingRecord);
    }

    private BigDecimal calculateTaxAmount(BigDecimal subtotal) {
        if (subtotal == null || subtotal.signum() <= 0) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }
        String strategy = taxStrategy == null ? "NONE" : taxStrategy.trim().toUpperCase(Locale.ROOT);
        return switch (strategy) {
            case "PERCENT", "PERCENT_OF_SUBTOTAL" -> subtotal
                    .multiply(taxRatePercent == null ? BigDecimal.ZERO : taxRatePercent)
                    .movePointLeft(2)
                    .setScale(2, RoundingMode.HALF_UP);
            default -> BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        };
    }

    @Transactional(readOnly = true)
    public List<BillingRecordResponse> getBillsForCustomer(Long customerId) {
        validateCustomerAccess(customerId);
        List<BillingRecord> records = TenantSecurityUtil.isGlobalSuperAdmin()
                ? billingRepository.findAllByCustomerId(customerId)
                : billingRepository.findAllByCustomerIdAndCompanyId(customerId, TenantSecurityUtil.currentCompanyIdOrFail());
        return records.stream()
                .map(this::mapToBillingRecordResponseWithCustomerName)
                .toList();
    }

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT')")
    @Transactional(readOnly = true)
    public List<BillingRecordResponse> getAllBills() {
        List<BillingRecord> records = billingRepository.findAll(
                TenantSecurityUtil.tenantScopedSpec(null),
                Sort.by(Sort.Direction.DESC, "billedAt")
        );
        return records.stream()
                .map(this::mapToBillingRecordResponseWithCustomerName)
                .toList();
    }

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT', 'ENGINEER')")
    @Transactional(readOnly = true)
    public InvoiceResponse getInvoiceByTransaction(Integer transactionId) {

        BillingRecord record = findVisibleBillByTransactionId(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found"));

        validateCustomerAccess(record.getCustomerId());
        return billingMapper.BillingEntityToInvoiceResponse(record);
    }

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT', 'ENGINEER') or (hasRole('CUSTOMER'))")
    @Transactional(readOnly = true)
    public CustomerBillingHistoryResponse getCustomerBillingHistory(Long customerId) {
        validateCustomerAccess(customerId);
        List<BillingRecord> records = TenantSecurityUtil.isGlobalSuperAdmin()
                ? billingRepository.findAllByCustomerId(customerId)
                : billingRepository.findAllByCustomerIdAndCompanyId(customerId, TenantSecurityUtil.currentCompanyIdOrFail());

        BigDecimal totalEnergy = records.stream()
                .map(BillingRecord::getEnergyKwh)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalAmount = records.stream()
                .map(BillingRecord::getTotalAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return CustomerBillingHistoryResponse.builder()
                .customerId(customerId)
                .totalEnergyKwh(totalEnergy)
                .totalAmount(totalAmount)
                .invoices(billingMapper.BillingEntityListToInvoiceResponseList(records))
                .build();
    }

    @Override
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT')")
    @Transactional(readOnly = true)
    public PageResponse<BillingRecordResponse> searchBills(BillingFilterRequest req) {
        String requestedSortBy = (req.getSortBy() == null || req.getSortBy().isBlank())
                ? "billedAt"
                : req.getSortBy().trim();
        String sortBy = SORT_FIELD_MAPPING.getOrDefault(requestedSortBy, "billedAt");

        Pageable pageable = CommonPageUtil.buildPageable(
                req.getPage(),
                req.getSize(),
                sortBy,
                req.getSortDirection() == null ? null : req.getSortDirection().trim().toUpperCase(Locale.ROOT),
                "billedAt",
                "id",
                Sort.Direction.DESC
        );

        Page<BillingRecord> page = billingRepository.findAll(
                TenantSecurityUtil.tenantScopedSpec(BillingSpecificationUtil.build(req)),
                pageable
        );

        return CommonPageUtil.toPageResponse(page, this::mapToBillingRecordResponseWithCustomerName);
    }

    @Override
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT')")
    @Transactional(readOnly = true)
    public void exportBills(BillingFilterRequest req, HttpServletResponse response) throws IOException {
        String requestedSortBy = (req.getSortBy() == null || req.getSortBy().isBlank())
                ? "billedAt"
                : req.getSortBy().trim();
        String sortBy = SORT_FIELD_MAPPING.getOrDefault(requestedSortBy, "billedAt");

        Sort sort = Sort.by(
                req.getSortDirection() != null && req.getSortDirection().equalsIgnoreCase("ASC")
                        ? Sort.Direction.ASC : Sort.Direction.DESC,
                sortBy
        );

        List<CsvExportUtil.CsvColumn<BillingRecordResponse>> columns = List.of(
                new CsvExportUtil.CsvColumn<>("Billing ID", BillingRecordResponse::getId),
                new CsvExportUtil.CsvColumn<>("Transaction ID", BillingRecordResponse::getTransactionId),
                new CsvExportUtil.CsvColumn<>("Customer ID", BillingRecordResponse::getCustomerId),
                new CsvExportUtil.CsvColumn<>("Customer Name", BillingRecordResponse::getCustomerName),
                new CsvExportUtil.CsvColumn<>("Energy (kWh)", BillingRecordResponse::getEnergyKwh),
                new CsvExportUtil.CsvColumn<>("Rate per kWh", BillingRecordResponse::getRatePerKwh),
                new CsvExportUtil.CsvColumn<>("Total Amount", BillingRecordResponse::getTotalAmount),
                new CsvExportUtil.CsvColumn<>("Currency", BillingRecordResponse::getCurrency),
                new CsvExportUtil.CsvColumn<>("Status", BillingRecordResponse::getStatus),
                new CsvExportUtil.CsvColumn<>("Billed At", BillingRecordResponse::getBilledAt)
        );

        CsvExportUtil.exportFiltered(
                response,
                "billing_export.csv",
                columns,
                billingRepository,
                TenantSecurityUtil.tenantScopedSpec(BillingSpecificationUtil.build(req)),
                sort,
                this::mapToBillingRecordResponseWithCustomerName
        );
    }

    private BillingRecordResponse mapToBillingRecordResponseWithCustomerName(BillingRecord record) {
        BillingRecordResponse response = billingMapper.BillingEntityToBillingRecordResponse(record);
        if (record.getCustomerId() != null) {
            CustomerResponse customer = getCustomerDetails(record.getCustomerId());
            if (customer != null) {
                response.setCustomerName(customer.getFirstName() + " " + customer.getLastName());
            }
        }

        if (record.getSiteId() != null) {
            siteRepository.findById(record.getSiteId()).ifPresent(site -> {
                if (site.getAddress() != null) {
                    String addressStr = site.getAddress().getAddressLine() + ", " +
                            site.getAddress().getCity() + ", " +
                            site.getAddress().getState() + ", " +
                            site.getAddress().getCountry();
                    response.setSiteAddress(addressStr);
                }
            });
        }
        return response;
    }

    private BigDecimal resolveFrozenRate(ChargingTransaction tx, Integer transactionId) {
        if (tx.getFrozenRatePerKwh() != null) {
            return tx.getFrozenRatePerKwh();
        }

        Long companyId = tx.getCompanyId();
        return companyId == null
                ? pricingSnapshotRepository.findByTransactionId(transactionId)
                .map(com.cstech.cms.entity.PricingSnapshot::getFinalRatePerKwh)
                .orElseThrow(() -> new CustomException(HttpStatus.BAD_REQUEST, "Frozen pricing missing for transaction " + transactionId))
                : pricingSnapshotRepository.findByTransactionIdAndCompanyId(transactionId, companyId)
                .map(com.cstech.cms.entity.PricingSnapshot::getFinalRatePerKwh)
                .orElseThrow(() -> new CustomException(HttpStatus.BAD_REQUEST, "Frozen pricing missing for transaction " + transactionId));
    }

    private Optional<PricingSnapshot> resolveVisiblePricingSnapshot(Integer transactionId) {
        if (TenantSecurityUtil.isGlobalSuperAdmin()) {
            return pricingSnapshotRepository.findByTransactionId(transactionId);
        }
        return pricingSnapshotRepository.findByTransactionIdAndCompanyId(transactionId, TenantSecurityUtil.currentCompanyIdOrFail());
    }

    private BigDecimal resolveBaseRate(PricingSnapshot snapshot, Integer transactionId) {
        if (snapshot.getPricingBreakdown() == null || snapshot.getPricingBreakdown().isBlank()) {
            return null;
        }
        try {
            JsonNode root = objectMapper.readTree(snapshot.getPricingBreakdown());
            JsonNode baseRate = root.get("baseRate");
            return baseRate == null || baseRate.isNull() ? null : baseRate.decimalValue();
        } catch (Exception e) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "Invalid pricing breakdown for transaction " + transactionId);
        }
    }

    private void validateCustomerAccess(Long customerId) {
        CustomerResponse customer = getCustomerDetails(customerId);
        if (customer == null) {
            throw new ResourceNotFoundException("Customer not found with id: " + customerId);
        }
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_CUSTOMER"))) {
            if (!customer.getEmail().equals(auth.getName())) {
                throw new AccessDeniedException("You can only access your own data");
            }
        }
    }

    private Optional<BillingRecord> findVisibleBillByTransactionId(Integer transactionId) {
        if (TenantSecurityUtil.isGlobalSuperAdmin()) {
            return billingRepository.findByTransactionId(transactionId);
        }
        return billingRepository.findByTransactionIdAndCompanyId(transactionId, TenantSecurityUtil.currentCompanyIdOrFail());
    }

    private Optional<ChargingTransaction> findVisibleTransaction(Integer transactionId) {
        if (TenantSecurityUtil.isGlobalSuperAdmin()) {
            return transactionRepository.findByTransactionId(transactionId);
        }
        return transactionRepository.findByTransactionIdAndCompanyId(transactionId, TenantSecurityUtil.currentCompanyIdOrFail());
    }
}
