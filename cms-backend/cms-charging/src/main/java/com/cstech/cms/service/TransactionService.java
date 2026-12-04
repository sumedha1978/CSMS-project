package com.cstech.cms.service;

import com.cstech.cms.context.TenantContext;
import com.cstech.cms.dto.ocpp.StartTransactionRequest;
import com.cstech.cms.dto.ocpp.StopTransactionRequest;
import com.cstech.cms.entity.Charger;
import com.cstech.cms.entity.ChargingTransaction;
import com.cstech.cms.enums.TransactionState;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.mapper.TransactionMapper;
import com.cstech.cms.repository.ChargerRepository;
import com.cstech.cms.repository.MeterValueRepository;
import com.cstech.cms.repository.TransactionRepository;
import com.cstech.cms.request.TransactionFilterRequest;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.response.TransactionResponse;
import com.cstech.cms.utility.CommonPageUtil;
import com.cstech.cms.utility.CsvExportUtil;
import com.cstech.cms.utility.TenantSecurityUtil;
import com.cstech.cms.utility.TransactionSpecificationUtil;
import com.cstech.cms.messaging.TransactionEventProducer;
import jakarta.transaction.Transactional;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

import static com.cstech.cms.utility.CommonPageUtil.buildPageable;
import static com.cstech.cms.utility.DateTimeUtil.nowUtc;
import static com.cstech.cms.utility.DateTimeUtil.parseOcppTimestampAsUtc;

@Slf4j
@Service
public class TransactionService {

    private static final Map<String, String> SORT_FIELD_MAPPING = Map.ofEntries(
            Map.entry("transactionId", "transactionId"),
            Map.entry("chargerId", "chargerId"),
            Map.entry("connectorId", "connectorId"),
            Map.entry("customerId", "customerId"),
            Map.entry("customerName", "customerName"),
            Map.entry("state", "state"),
            Map.entry("startTime", "startTime"),
            Map.entry("endTime", "endTime"),
            Map.entry("energyConsumedKwh", "energyConsumedKwh"),
            Map.entry("id", "id")
    );

    private final TransactionRepository repository;
    private final ChargerRepository chargerRepository;
    private final MeterValueRepository meterValueRepository;
    private final TransactionEventProducer transactionEventProducer;
    private final PricingFreezeClient pricingFreezeClient;

    public TransactionService(
            TransactionRepository repository,
            ChargerRepository chargerRepository,
            MeterValueRepository meterValueRepository,
            TransactionEventProducer transactionEventProducer,
            PricingFreezeClient pricingFreezeClient) {
        this.repository = repository;
        this.chargerRepository = chargerRepository;
        this.meterValueRepository = meterValueRepository;
        this.transactionEventProducer = transactionEventProducer;
        this.pricingFreezeClient = pricingFreezeClient;
    }

    @Transactional
    public int start(String chargerId, StartTransactionRequest payload, Long customerId, String customerName) {

        Integer connectorId = payload.getConnectorId();
        Charger charger = resolveVisibleCharger(chargerId)
                .orElseThrow(() -> new IllegalStateException("Unknown charger"));

        // 🔒 HARD LOCK: one active tx per connector
        if (hasActiveTransaction(chargerId, connectorId)) {
            throw new IllegalStateException(
                    "Active transaction already exists on connector " + connectorId
            );
        }
        if (payload.getMeterStart() == null || payload.getMeterStart() < 0) {
            throw new IllegalStateException("Invalid meterStart");
        }

        LocalDateTime startTime = parseOcppTimestampAsUtc(payload.getTimestamp());

        if (startTime.isAfter(nowUtc().plusMinutes(2))) {
            throw new IllegalStateException("Start timestamp in future");
        }

        ChargingTransaction tx = new ChargingTransaction();
        tx.setChargerId(chargerId);
        tx.setConnectorId(connectorId);
        tx.setCustomerId(customerId);
        tx.setCustomerName(customerName);
        tx.setCompanyId(com.cstech.cms.context.TenantContext.getCurrentTenant());
        tx.setSiteId(charger.getSiteId());
        tx.setMeterStart(payload.getMeterStart());
        tx.setStartTime(startTime);
        tx.setState(TransactionState.ACTIVE);

        // 1️⃣ First save to generate DB id
        repository.save(tx);

        // 2️⃣ Use DB id as OCPP transactionId
        tx.setTransactionId(tx.getId().intValue());

        try {
            if (tx.getSiteId() != null) {
                PricingFreezeClient.FrozenPricing pricing = pricingFreezeClient.freeze(
                        tx.getCompanyId(), tx.getSiteId(), tx.getTransactionId(), tx.getStartTime());
                tx.setPricingSnapshotId(pricing.snapshotId());
                tx.setFrozenRatePerKwh(pricing.ratePerKwh());
                tx.setPricingCurrency(pricing.currency());
            }
        } catch (RuntimeException ex) {
            repository.delete(tx);
            throw ex;
        }

        repository.save(tx);

        transactionEventProducer.publishStartedEvent(tx);

        return tx.getTransactionId();
    }

    public boolean hasActiveTransaction(String chargerId, Integer connectorId) {
        Long companyId = TenantContext.getCurrentTenant();
        return companyId == null
                ? repository.existsByChargerIdAndConnectorIdAndEndTimeIsNull(chargerId, connectorId)
                : repository.existsByChargerIdAndConnectorIdAndCompanyIdAndEndTimeIsNull(chargerId, connectorId, companyId);
    }

    public List<ChargingTransaction> findActiveByCharger(String chargerId) {
        Long companyId = TenantContext.getCurrentTenant();
        return companyId == null
                ? repository.findByChargerIdAndState(chargerId, TransactionState.ACTIVE)
                : repository.findByChargerIdAndStateAndCompanyId(chargerId, TransactionState.ACTIVE, companyId);
    }

    public Optional<ChargingTransaction> findActiveByChargerAndConnector(
            String chargerId,
            Integer connectorId
    ) {
        Long companyId = TenantContext.getCurrentTenant();
        return companyId == null
                ? repository.findByChargerIdAndConnectorIdAndEndTimeIsNull(chargerId, connectorId)
                : repository.findByChargerIdAndConnectorIdAndCompanyIdAndEndTimeIsNull(chargerId, connectorId, companyId);
    }

    @Transactional
    public boolean stopIfActive(String chargerId, StopTransactionRequest dto) {

        if (dto == null || dto.getTransactionId() == null) {
            throw new IllegalArgumentException("transactionId is required");
        }

        ChargingTransaction tx = findVisibleTransaction(dto.getTransactionId())
                .orElseThrow(() ->
                        new IllegalStateException(
                                "Transaction not found: " + dto.getTransactionId()
                        )
                );

        // 🔒 1️⃣ Charger binding validation
        if (!chargerId.equals(tx.getChargerId())) {
            throw new IllegalStateException(
                    "Transaction does not belong to charger " + chargerId
            );
        }

        // 🔒 2️⃣ Idempotency (already stopped)
        if (tx.getEndTime() != null || tx.getState() != TransactionState.ACTIVE) {
            return false;
        }

        // 🔒 3️⃣ Stop timestamp validation
        LocalDateTime stopTime =
                dto.getTimestamp() != null
                        ? parseOcppTimestampAsUtc(dto.getTimestamp())
                        : nowUtc();

        if (stopTime.isAfter(nowUtc().plusMinutes(2))) {
            throw new IllegalStateException("Stop timestamp in future");
        }

        if (tx.getStartTime() != null && stopTime.isBefore(tx.getStartTime())) {
            throw new IllegalStateException("Stop time before start time");
        }

        tx.setEndTime(stopTime);
        tx.setStopReason(dto.getReason());

        // 🔒 4️⃣ Safe Energy Calculation (Authoritative)
        if (tx.getMeterStart() == null) {
            tx.setTotalAmount(calculateAmount(tx.getEnergyConsumedKwh(), tx.getFrozenRatePerKwh()));
            tx.setState(determineFinalState(dto.getReason()));
            repository.save(tx);
            transactionEventProducer.publishCompletedEvent(tx);
            return true;
        }

        BigDecimal startWh = BigDecimal.valueOf(tx.getMeterStart());
        BigDecimal meterStopWh =
                dto.getMeterStop() != null
                        ? BigDecimal.valueOf(dto.getMeterStop())
                        : null;

        // 🔍 Fetch last stored energy from DB
        BigDecimal lastWh =
                meterValueRepository.findLastEnergy(tx.getTransactionId(), tx.getCompanyId());

        if (lastWh != null) {

            BigDecimal delta = lastWh.subtract(startWh);

            if (delta.compareTo(BigDecimal.valueOf(500_000)) > 0) {
                log.error("ENERGY SPIKE DETECTED → txId={}, delta={}", tx.getTransactionId(), delta);
                throw new IllegalStateException("Unrealistic energy spike detected");
            }
        }

        // 🔒 Choose safest meterStop
        BigDecimal safeStopWh = meterStopWh;

        if (lastWh != null) {

            if (meterStopWh == null) {
                safeStopWh = lastWh;
            } else {
                // pick the greater value to avoid rollback attack
                safeStopWh = lastWh.compareTo(meterStopWh) > 0
                        ? lastWh
                        : meterStopWh;
            }
        }

        if (safeStopWh == null) {
            throw new IllegalStateException("No valid meter stop value available");
        }

        if (safeStopWh.compareTo(startWh) < 0) {
            throw new IllegalStateException("meterStop less than meterStart");
        }

        BigDecimal consumedWh = safeStopWh.subtract(startWh);

        tx.setMeterStop(safeStopWh.intValue());

        tx.setEnergyConsumedKwh(
                consumedWh
                        .divide(BigDecimal.valueOf(1000), 6, RoundingMode.HALF_UP)
                        .doubleValue()
        );

        tx.setTotalAmount(calculateAmount(tx.getEnergyConsumedKwh(), tx.getFrozenRatePerKwh()));

        tx.setState(determineFinalState(dto.getReason()));

        repository.save(tx);
        transactionEventProducer.publishCompletedEvent(tx);

        return true; // ✅ only on first valid stop
    }

    public boolean isTransactionActive(String chargerId, Integer transactionId) {
        return findVisibleTransactionByState(transactionId, TransactionState.ACTIVE)
                .map(tx -> chargerId.equals(tx.getChargerId()))
                .orElse(false);
    }

    public boolean isTransactionBoundToConnector(
            String chargerId,
            Integer connectorId,
            Integer transactionId
    ) {
        return findVisibleTransactionByState(transactionId, TransactionState.ACTIVE)
                .map(tx ->
                        chargerId.equals(tx.getChargerId()) &&
                                connectorId.equals(tx.getConnectorId())
                )
                .orElse(false);
    }

    public ChargingTransaction getTransactionOrFail(Integer transactionId) {
        return findVisibleTransaction(transactionId)
                .orElseThrow(() ->
                        new IllegalStateException("Transaction not found: " + transactionId));
    }

    @Transactional
    public void forceStopWithEnergyRecovery(ChargingTransaction tx, String reason) {

        if (tx == null) return;

        if (tx.getEndTime() != null || tx.getState() != TransactionState.ACTIVE) {
            log.info("Transaction {} already stopped, skipping force-stop", tx.getTransactionId());
            return;
        }

        tx.setEndTime(nowUtc());
        tx.setStopReason(reason);
        if (tx.getMeterStart() == null) {
            tx.setState(determineFinalState(reason));
            repository.save(tx);
            transactionEventProducer.publishCompletedEvent(tx);
            return;
        }

        BigDecimal lastWh =
                meterValueRepository.findLastEnergy(tx.getTransactionId(), tx.getCompanyId());

        if (lastWh != null) {

            BigDecimal startWh = BigDecimal.valueOf(tx.getMeterStart());

            if (lastWh.compareTo(startWh) >= 0) {

                BigDecimal delta = lastWh.subtract(startWh);

                if (delta.compareTo(BigDecimal.valueOf(500_000)) > 0) {
                    log.error("ENERGY SPIKE DETECTED → txId={}, delta={}", tx.getTransactionId(), delta);

                    tx.setState(determineFinalState(reason));
                    repository.save(tx);
                    transactionEventProducer.publishCompletedEvent(tx);

                    return;
                }

                tx.setMeterStop(lastWh.intValue());

                tx.setEnergyConsumedKwh(
                        delta
                                .divide(BigDecimal.valueOf(1000), 6, RoundingMode.HALF_UP)
                                .doubleValue()
                );
                tx.setTotalAmount(calculateAmount(tx.getEnergyConsumedKwh(), tx.getFrozenRatePerKwh()));

            }
        } else {
            log.warn("Energy recovery failed → no meter values found for txId={}", tx.getTransactionId());
        }

        tx.setState(determineFinalState(reason));

        repository.save(tx);
        transactionEventProducer.publishCompletedEvent(tx);
    }

    private TransactionState determineFinalState(String reason) {
        if (reason == null) {
            return TransactionState.COMPLETED;
        }

        return switch (reason) {
            case "EmergencyStop", "HardReset", "Reboot", "PowerLoss", "SoftReset" -> TransactionState.STOPPED;
            default -> TransactionState.COMPLETED;
        };
    }

    public boolean isConnectorActive(String chargerId, Integer connectorId) {
        Long companyId = TenantContext.getCurrentTenant();
        return companyId == null
                ? repository.existsByChargerIdAndConnectorIdAndEndTimeIsNull(chargerId, connectorId)
                : repository.existsByChargerIdAndConnectorIdAndCompanyIdAndEndTimeIsNull(chargerId, connectorId, companyId);
    }

    public PageResponse<TransactionResponse> searchTransactions(TransactionFilterRequest req) {
        String requestedSortBy = (req.getSortBy() == null || req.getSortBy().isBlank())
                ? "startTime"
                : req.getSortBy().trim();
        String sortBy = SORT_FIELD_MAPPING.get(requestedSortBy);

        if (sortBy == null) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "Unsupported sortBy value: " + requestedSortBy);
        }

        Pageable pageable = buildPageable(
                req.getPage(),
                req.getSize(),
                sortBy,
                req.getSortDirection() == null ? null : req.getSortDirection().trim().toUpperCase(Locale.ROOT),
                "startTime",
                "id",
                org.springframework.data.domain.Sort.Direction.DESC
        );

        Page<ChargingTransaction> page = repository.findAll(
                TenantSecurityUtil.tenantScopedSpec(TransactionSpecificationUtil.build(req)),
                pageable
        );

        return CommonPageUtil.toPageResponse(page, TransactionMapper.INSTANCE::transactionEntityToTransactionResponse);
    }

    public void exportTransactions(TransactionFilterRequest req, HttpServletResponse response) throws IOException {
        String requestedSortBy = (req.getSortBy() == null || req.getSortBy().isBlank())
                ? "startTime"
                : req.getSortBy().trim();
        String sortBy = SORT_FIELD_MAPPING.getOrDefault(requestedSortBy, "startTime");

        Sort sort = Sort.by(
                req.getSortDirection() != null && req.getSortDirection().equalsIgnoreCase("ASC")
                        ? Sort.Direction.ASC : Sort.Direction.DESC,
                sortBy
        );

        List<CsvExportUtil.CsvColumn<TransactionResponse>> columns = List.of(
                new CsvExportUtil.CsvColumn<>("Transaction ID", TransactionResponse::getTransactionId),
                new CsvExportUtil.CsvColumn<>("Charger ID", TransactionResponse::getChargerId),
                new CsvExportUtil.CsvColumn<>("Connector ID", TransactionResponse::getConnectorId),
                new CsvExportUtil.CsvColumn<>("Customer ID", TransactionResponse::getCustomerId),
                new CsvExportUtil.CsvColumn<>("Customer Name", TransactionResponse::getCustomerName),
                new CsvExportUtil.CsvColumn<>("State", TransactionResponse::getState),
                new CsvExportUtil.CsvColumn<>("Start Time", TransactionResponse::getStartTime),
                new CsvExportUtil.CsvColumn<>("End Time", TransactionResponse::getEndTime),
                new CsvExportUtil.CsvColumn<>("Energy Consumed (kWh)", TransactionResponse::getEnergyConsumedKwh),
                new CsvExportUtil.CsvColumn<>("Meter Start", TransactionResponse::getMeterStart),
                new CsvExportUtil.CsvColumn<>("Meter Stop", TransactionResponse::getMeterStop),
                new CsvExportUtil.CsvColumn<>("Total Amount", TransactionResponse::getTotalAmount),
                new CsvExportUtil.CsvColumn<>("Stop Reason", TransactionResponse::getStopReason)
        );

        CsvExportUtil.exportFiltered(
                response,
                "transactions_export.csv",
                columns,
                repository,
                TenantSecurityUtil.tenantScopedSpec(TransactionSpecificationUtil.build(req)),
                sort,
                TransactionMapper.INSTANCE::transactionEntityToTransactionResponse
        );
    }

    private BigDecimal calculateAmount(Double energyKwh, BigDecimal frozenRatePerKwh) {
        if (energyKwh == null || frozenRatePerKwh == null) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }

        return BigDecimal.valueOf(energyKwh)
                .multiply(frozenRatePerKwh)
                .setScale(2, RoundingMode.HALF_UP);
    }

    private Optional<ChargingTransaction> findVisibleTransaction(Integer transactionId) {
        if (TenantSecurityUtil.isGlobalSuperAdmin()) {
            return repository.findByTransactionId(transactionId);
        }

        Long companyId = TenantContext.getCurrentTenant();
        return companyId == null
                ? repository.findByTransactionId(transactionId)
                : repository.findByTransactionIdAndCompanyId(transactionId, companyId);
    }

    private Optional<ChargingTransaction> findVisibleTransactionByState(Integer transactionId, TransactionState state) {
        if (TenantSecurityUtil.isGlobalSuperAdmin()) {
            return repository.findByTransactionIdAndState(transactionId, state);
        }

        Long companyId = TenantContext.getCurrentTenant();
        return companyId == null
                ? repository.findByTransactionIdAndState(transactionId, state)
                : repository.findByTransactionIdAndStateAndCompanyId(transactionId, state, companyId);
    }

    private Optional<Charger> resolveVisibleCharger(String chargerId) {
        if (TenantSecurityUtil.isGlobalSuperAdmin()) {
            return chargerRepository.findById(chargerId);
        }

        Long companyId = TenantContext.getCurrentTenant();
        Long siteId = TenantContext.getCurrentSite();

        if (siteId != null) {
            return chargerRepository.findByIdAndCompanyIdAndSiteId(chargerId, companyId, siteId);
        }

        return chargerRepository.findByIdAndCompanyId(chargerId, companyId);
    }

}
