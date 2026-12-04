package com.cstech.cms.service;

import com.cstech.cms.constants.ErrorConstants;
import com.cstech.cms.context.TenantContext;
import com.cstech.cms.dto.ocpp.GroupedMeterValues;
import com.cstech.cms.dto.ocpp.MeterValuesRequest;
import com.cstech.cms.entity.ChargingTransaction;
import com.cstech.cms.entity.MeterValue;
import com.cstech.cms.enums.AlertSeverity;
import com.cstech.cms.enums.AlertType;
import com.cstech.cms.enums.TransactionState;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.repository.ChargerRepository;
import com.cstech.cms.repository.MeterValueRepository;
import com.cstech.cms.repository.TransactionRepository;
import com.cstech.cms.request.AlertRequest;
import com.cstech.cms.utility.TenantSecurityUtil;
import com.cstech.cms.messaging.AlertEventProducer;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

import static com.cstech.cms.utility.DateTimeUtil.nowUtc;
import static com.cstech.cms.utility.DateTimeUtil.parseOcppTimestampAsUtc;

@Slf4j
@Service
public class MeterValueService {


    private final TransactionRepository transactionRepository;
    private final AlertEventProducer alertEventProducer;
    private final ChargerRepository chargerRepository;
    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;
    private final MeterValueRepository meterValueRepository;

    public MeterValueService (TransactionRepository transactionRepository,
                              AlertEventProducer alertEventProducer,
                              ChargerRepository chargerRepository,
                              JdbcTemplate jdbcTemplate,
                              ObjectMapper objectMapper,
                              MeterValueRepository meterValueRepository) {

        this.transactionRepository = transactionRepository;
        this.alertEventProducer = alertEventProducer;
        this.chargerRepository = chargerRepository;
        this.jdbcTemplate = jdbcTemplate;
        this.objectMapper = objectMapper;
        this.meterValueRepository = meterValueRepository;
    }

    private final ConcurrentHashMap<Integer, BigDecimal> lastEnergyCache = new ConcurrentHashMap<>();

    private static final BigDecimal VOLTAGE_SPIKE_THRESHOLD = new BigDecimal("1000.0");
    private static final BigDecimal CURRENT_ZERO_THRESHOLD = new BigDecimal("0.0");

    private static final String INSERT_SQL = """
        INSERT INTO meter_value (
            company_id,
            site_id,
            charger_id,
            connector_id,
            transaction_id,
            timestamp,
            energy_wh,
            power_w,
            payload
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, CAST(? AS jsonb))
        ON CONFLICT (
            company_id,
            transaction_id,
            timestamp
        )
        DO NOTHING
        """;

    @Transactional
    public void saveMeterValues(MeterValuesRequest dto) {

        Integer txId = dto.getTransactionId();
        Integer connectorId = dto.getConnectorId();

        Long currentTenant = TenantContext.getCurrentTenant();
        ChargingTransaction tx = (currentTenant == null
                ? transactionRepository.findByTransactionId(txId)
                : transactionRepository.findByTransactionIdAndCompanyId(txId, currentTenant))
                .orElseThrow(() -> new IllegalStateException("Unknown transaction"));

        String chargerId = tx.getChargerId();
        Long companyId = tx.getCompanyId(); // Get from transaction entity

        List<Object[]> batchArgs = new ArrayList<>();

        for (MeterValuesRequest.MeterValue mv : dto.getMeterValue()) {

            LocalDateTime ts = parseOcppTimestampAsUtc(mv.getTimestamp());

            // ===== FUTURE TIMESTAMP =====
            if (ts.isAfter(nowUtc().plusMinutes(2))) {
                log.warn("Future timestamp skipped → txId={}, ts={}", txId, ts);
                raiseMeterAlert(chargerId, connectorId, txId,
                        ErrorConstants.FUTURE_TIMESTAMP, "Future timestamp");
                continue;
            }

            Aggregation ctx = new Aggregation();

            for (MeterValuesRequest.SampledValue sv : mv.getSampledValue()) {

                BigDecimal raw = parse(sv.getValue());
                if (raw == null) {
                    log.warn("Invalid numeric skipped → {}", sv.getValue());
                    continue;
                }

                String key = buildKey(sv);

                // 🔥 FULL PAYLOAD (with metadata)
                ctx.payload.put(key, raw);
                ctx.payload.put(key + "_unit", sv.getUnit());
                ctx.payload.put(key + "_context", sv.getContext());
                ctx.payload.put(key + "_format", sv.getFormat());

                switch (sv.getMeasurand()) {

                    case "Energy.Active.Import.Register" -> {

                        BigDecimal normalized = normalizeEnergy(raw, sv.getUnit());

                        if (normalized.compareTo(BigDecimal.ZERO) < 0) {
                            log.error("NEGATIVE ENERGY → txId={}, val={}", txId, normalized);
                            raiseMeterAlert(chargerId, connectorId, txId,
                                    ErrorConstants.NEGATIVE_ENERGY,
                                    "Negative energy");
                            continue;
                        }

                        if (tx.getMeterStart() != null &&
                                normalized.compareTo(BigDecimal.valueOf(tx.getMeterStart())) < 0) {

                            log.error("ENERGY < meterStart → txId={}, val={}", txId, normalized);
                            raiseMeterAlert(chargerId, connectorId, txId,
                                    ErrorConstants.ENERGY_ROLLBACK,
                                    "Below meterStart");
                            continue;
                        }

                        BigDecimal last = lastEnergyCache.get(txId);

                        if (last == null) {
                            last = meterValueRepository.findLastEnergy(txId, companyId);
                            if (last != null) {
                                lastEnergyCache.put(txId, last);
                            }
                        }

                        // ❌ ROLLBACK CHECK
                        if (last != null && normalized.compareTo(last) < 0) {
                            log.error("ENERGY ROLLBACK → txId={}, last={}, new={}", txId, last, normalized);
                            raiseMeterAlert(chargerId, connectorId, txId,
                                    ErrorConstants.ENERGY_ROLLBACK,
                                    "Below last stored");
                            continue;
                        }

                        // 🚨 SPIKE DETECTION (ADD THIS)
                        if (last != null) {

                            BigDecimal delta = normalized.subtract(last);

                            // example threshold: 100 kWh jump (configurable)
                            if (delta.compareTo(BigDecimal.valueOf(100_000)) > 0) {

                                log.error("ENERGY SPIKE DETECTED → txId={}, last={}, new={}, delta={}",
                                        txId, last, normalized, delta);

                                raiseMeterAlert(chargerId, connectorId, txId,
                                        ErrorConstants.ENERGY_SPIKE,
                                        "Unrealistic energy spike detected");

                                continue;
                            }
                        }

                        // ✅ VALID ENERGY
                        ctx.energy = normalized;
                        lastEnergyCache.put(txId, normalized);

                        ctx.energy = normalized;
                        lastEnergyCache.put(txId, normalized);
                    }

                    case "Power.Active.Import" -> {
                        ctx.power = normalizePower(raw, sv.getUnit());
                    }
                    case "Voltage" -> {

                        if (raw.compareTo(VOLTAGE_SPIKE_THRESHOLD) > 0) {

                            log.error("VOLTAGE SPIKE → txId={}, value={}", txId, raw);

                            raiseChargerAlert(chargerId, connectorId, txId,
                                    ErrorConstants.VOLTAGE_SPIKE,
                                    "Voltage spike detected");
                        }
                    }

                    case "Current.Import" -> {

                        if (tx.getState() == TransactionState.ACTIVE &&
                                raw.compareTo(CURRENT_ZERO_THRESHOLD) <= 0) {

                            log.warn("CURRENT DROP DURING ACTIVE SESSION → txId={}, value={}", txId, raw);

                            raiseChargerAlert(chargerId, connectorId, txId,
                                    ErrorConstants.CURRENT_DROP,
                                    "Current dropped during active charging");
                        }
                    }

                    default -> {
                        // already captured in payload
                    }
                }

            }

            try {
                String json = objectMapper.writeValueAsString(ctx.payload);

                batchArgs.add(new Object[]{
                        companyId,
                        tx.getSiteId(),
                        chargerId,
                        connectorId,
                        txId,
                        ts,
                        ctx.energy,
                        ctx.power,
                        json
                });

            } catch (Exception e) {
                log.error("JSON serialization failed", e);
            }
        }

        if (!batchArgs.isEmpty()) {
            int[] results = jdbcTemplate.batchUpdate(INSERT_SQL, batchArgs);

            log.debug("Batch insert complete → size={}, inserted={}",
                    batchArgs.size(),
                    Arrays.stream(results).sum());


        }
    }


    // ================= HELPERS =================

    private BigDecimal parse(String v) {
        try { return new BigDecimal(v); }
        catch (Exception e) { return null; }
    }

    private String buildKey(MeterValuesRequest.SampledValue sv) {
        return sv.getMeasurand() + (sv.getPhase() != null ? "_" + sv.getPhase() : "");
    }

    private BigDecimal normalizeEnergy(BigDecimal raw, String unit) {
        return "kWh".equalsIgnoreCase(unit)
                ? raw.multiply(BigDecimal.valueOf(1000))
                : raw;
    }

    private BigDecimal normalizePower(BigDecimal raw, String unit) {
        return "kW".equalsIgnoreCase(unit)
                ? raw.multiply(BigDecimal.valueOf(1000))
                : raw;
    }


    // ================= ALERTS =================

    private void raiseTransactionAlert(String chargerId, Integer connectorId,
                                       Integer txId, String code, String msg) {
        alertEventProducer.publishAlert(AlertRequest.builder()
                .type(AlertType.TRANSACTION)
                .severity(AlertSeverity.WARNING)
                .chargerId(chargerId)
                .connectorId(connectorId)
                .transactionId(txId)
                .errorCode(code)
                .message(msg)
                .build());
    }

    private void raiseMeterAlert(String chargerId, Integer connectorId,
                                 Integer txId, String code, String msg) {
        alertEventProducer.publishAlert(AlertRequest.builder()
                .type(AlertType.METER)
                .severity(AlertSeverity.CRITICAL)
                .chargerId(chargerId)
                .connectorId(connectorId)
                .transactionId(txId)
                .errorCode(code)
                .message(msg)
                .build());
    }

    private void raiseChargerAlert(String chargerId, Integer connectorId,
                                   Integer txId, String code, String msg) {
        alertEventProducer.publishAlert(AlertRequest.builder()
                .type(AlertType.CHARGER)
                .severity(AlertSeverity.WARNING)
                .chargerId(chargerId)
                .connectorId(connectorId)
                .transactionId(txId)
                .errorCode(code)
                .message(msg)
                .build());
    }

    private static class Aggregation {
        BigDecimal energy;
        BigDecimal power;

        Map<String, Object> payload = new HashMap<>();
    }


    public List<MeterValue> getFilteredMeterValues(String chargerId, Integer connectorId, Integer transactionId) {
        Long siteId = TenantContext.getCurrentSite();

        // Resolve chargerId and connectorId from transaction if not provided
        if (transactionId != null && (chargerId == null || connectorId == null)) {
            ChargingTransaction tx;
            if (TenantSecurityUtil.isGlobalSuperAdmin()) {
                tx = (siteId != null 
                    ? transactionRepository.findByTransactionIdAndSiteId(transactionId, siteId)
                    : transactionRepository.findByTransactionId(transactionId))
                    .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, "Transaction not found"));
            } else {
                tx = (siteId != null
                    ? transactionRepository.findByTransactionIdAndSiteId(transactionId, siteId)
                    : transactionRepository.findByTransactionIdAndCompanyId(transactionId, TenantSecurityUtil.currentCompanyIdOrFail()))
                    .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, "Transaction not found"));
            }
            if (chargerId == null) {
                chargerId = tx.getChargerId();
            }
            if (connectorId == null) {
                connectorId = tx.getConnectorId();
            }
        }

        // 1. Mandatory parameter validation
        if (chargerId == null || chargerId.isBlank() ||
                connectorId == null ||
                transactionId == null) {

            throw new CustomException(HttpStatus.BAD_REQUEST,
                    "chargerId, connectorId, and transactionId are required");
        }

        // 2. Validate charger exists
        if (TenantSecurityUtil.isGlobalSuperAdmin()) {
            if (siteId != null) {
                chargerRepository.findByIdAndSiteId(chargerId, siteId)
                        .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, "Charger not found on this site"));
            } else {
                chargerRepository.findById(chargerId)
                        .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, "Charger not found"));
            }
        } else {
            if (siteId != null) {
                chargerRepository.findByIdAndCompanyIdAndSiteId(chargerId, TenantSecurityUtil.currentCompanyIdOrFail(), siteId)
                        .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, "Charger not found on this site"));
            } else {
                chargerRepository.findByIdAndCompanyId(chargerId, TenantSecurityUtil.currentCompanyIdOrFail())
                        .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, "Charger not found"));
            }
        }

        // 3. Validate transaction exists (NO state check)
        ChargingTransaction tx;
        if (TenantSecurityUtil.isGlobalSuperAdmin()) {
            tx = (siteId != null 
                ? transactionRepository.findByTransactionIdAndSiteId(transactionId, siteId)
                : transactionRepository.findByTransactionId(transactionId))
                .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, "Transaction not found"));
        } else {
            tx = (siteId != null
                ? transactionRepository.findByTransactionIdAndSiteId(transactionId, siteId)
                : transactionRepository.findByTransactionIdAndCompanyId(transactionId, TenantSecurityUtil.currentCompanyIdOrFail()))
                .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, "Transaction not found"));
        }

        // 4. Validate charger exists (NO status check)
        if (TenantSecurityUtil.isGlobalSuperAdmin()) {
            chargerRepository.findById(chargerId)
                    .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, "Charger not found"));
        } else {
            chargerRepository.findByIdAndCompanyId(chargerId, TenantSecurityUtil.currentCompanyIdOrFail())
                    .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, "Charger not found"));
        }

        // 5. Validate relation (IMPORTANT ✅)
        if (!tx.getChargerId().equals(chargerId) ||
                !tx.getConnectorId().equals(connectorId)) {

            throw new CustomException(HttpStatus.BAD_REQUEST,
                    String.format("Transaction %d does not belong to Charger %s and Connector %d",
                            transactionId, chargerId, connectorId));
        }

        // 6. Fetch data (no restriction on ACTIVE / Charging)
        if (TenantSecurityUtil.isGlobalSuperAdmin()) {
            return siteId != null
                ? meterValueRepository.findByChargerIdAndSiteIdOrderByTimestampDesc(chargerId, siteId).stream()
                    .filter(mv -> transactionId.equals(mv.getTransactionId()))
                    .sorted(Comparator.comparing(MeterValue::getTimestamp))
                    .collect(Collectors.toList())
                : meterValueRepository.findByChargerIdAndConnectorIdAndTransactionIdOrderByTimestampAsc(
                        chargerId, connectorId, transactionId);
        } else {
             return siteId != null
                ? meterValueRepository.findByChargerIdAndSiteIdOrderByTimestampDesc(chargerId, siteId).stream()
                    .filter(mv -> transactionId.equals(mv.getTransactionId()))
                    .sorted(Comparator.comparing(MeterValue::getTimestamp))
                    .collect(Collectors.toList())
                : meterValueRepository.findByChargerIdAndConnectorIdAndTransactionIdAndCompanyIdOrderByTimestampAsc(
                        chargerId, connectorId, transactionId, TenantSecurityUtil.currentCompanyIdOrFail());
        }
    }

    /**
     * Returns the filtered meter values grouped into GroupedMeterValues objects.
     * This re-uses existing validation in getFilteredMeterValues(...) and maps the
     * resulting entity rows into grouped DTOs for API use.
     */
    public List<GroupedMeterValues> getGroupedFilteredMeterValues(String chargerId, Integer connectorId, Integer transactionId) {
        List<MeterValue> rows = getFilteredMeterValues(chargerId, connectorId, transactionId);
        return groupMeterValues(rows);
    }

    public List<GroupedMeterValues> getGroupedMeterValuesByCurrentSite() {
        List<MeterValue> rows = TenantSecurityUtil.isGlobalSuperAdmin()
                ? meterValueRepository.findAllByOrderByTimestampDesc()
                : meterValueRepository.findAllByCompanyIdOrderByTimestampDesc(TenantSecurityUtil.currentCompanyIdOrFail());
        return groupMeterValues(rows);
    }

    public List<GroupedMeterValues> getGroupedMeterValuesBySite(Long siteId) {
        List<MeterValue> rows = TenantSecurityUtil.isGlobalSuperAdmin()
                ? meterValueRepository.findAllBySiteIdOrderByTimestampDesc(siteId)
                : meterValueRepository.findAllBySiteIdAndCompanyIdOrderByTimestampDesc(siteId, TenantSecurityUtil.currentCompanyIdOrFail());
        return groupMeterValues(rows);
    }

    // ---- Mapping helpers to return grouped DTOs for API responses ----
    public List<GroupedMeterValues> groupMeterValues(List<MeterValue> rows) {

        return rows.stream()
                .map(row -> {
                    List<GroupedMeterValues.MeterValueSampleDTO> samples = new ArrayList<>();

                    Map<String, Object> payload = row.getPayload() != null
                        ? new HashMap<>(row.getPayload())
                        : new HashMap<>();

                    // Identify all base measurand keys (those not ending in _unit, _context, _format)
                    List<String> baseKeys = payload.keySet().stream()
                            .filter(k -> !k.endsWith("_unit") && !k.endsWith("_context") && !k.endsWith("_format"))
                            .collect(Collectors.toList());

                    for (String key : baseKeys) {
                        Object val = payload.get(key);
                        String unit = (String) payload.get(key + "_unit");
                        String context = (String) payload.get(key + "_context");
                        String format = (String) payload.get(key + "_format");

                        // Extract phase if present (e.g., "Voltage_L1")
                        String measurand = key;
                        String phase = null;
                        if (key.contains("_")) {
                            int lastUnderscore = key.lastIndexOf("_");
                            String possiblePhase = key.substring(lastUnderscore + 1);
                            if (Arrays.asList("L1", "L2", "L3", "N", "L1-N", "L2-N", "L3-N", "L1-L2", "L2-L3", "L3-L1").contains(possiblePhase)) {
                                measurand = key.substring(0, lastUnderscore);
                                phase = possiblePhase;
                            }
                        }

                        BigDecimal numericVal = null;
                        if (val instanceof Number) {
                            numericVal = new BigDecimal(val.toString());
                        } else if (val instanceof String) {
                            try { numericVal = new BigDecimal((String) val); } catch (Exception ignored) {}
                        }

                        samples.add(GroupedMeterValues.MeterValueSampleDTO.builder()
                                .measurand(measurand)
                                .value(val != null ? val.toString() : null)
                                .unit(unit)
                                .phase(phase)
                                .context(context)
                                .format(format)
                                .energyWh("Energy.Active.Import.Register".equals(measurand) ? numericVal : null)
                                .powerW("Power.Active.Import".equals(measurand) ? numericVal : null)
                                .build());
                    }

                    return GroupedMeterValues.builder()
                            .timestamp(row.getTimestamp())
                            .chargerId(row.getChargerId())
                            .transactionId(row.getTransactionId())
                            .connectorId(row.getConnectorId())
                            .samples(samples)
                            .build();
                })
                .sorted(Comparator.comparing(GroupedMeterValues::getTimestamp))
                .collect(Collectors.toList());
    }

}
