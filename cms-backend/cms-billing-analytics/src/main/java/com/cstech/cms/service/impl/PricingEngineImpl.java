package com.cstech.cms.service.impl;

import com.cstech.cms.entity.CampaignUsage;
import com.cstech.cms.entity.PricingCampaign;
import com.cstech.cms.entity.PricingSnapshot;
import com.cstech.cms.entity.Site;
import com.cstech.cms.entity.SurgePricingRule;
import com.cstech.cms.entity.TariffPlan;
import com.cstech.cms.entity.TariffPlanAssignment;
import com.cstech.cms.entity.TariffTimeSlot;
import com.cstech.cms.enums.DayType;
import com.cstech.cms.enums.PricingScope;
import com.cstech.cms.enums.PricingSource;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.repository.CampaignUsageRepository;
import com.cstech.cms.repository.PricingCampaignRepository;
import com.cstech.cms.repository.PricingSnapshotRepository;
import com.cstech.cms.repository.SiteRepository;
import com.cstech.cms.repository.SurgePricingRuleRepository;
import com.cstech.cms.repository.TariffPlanAssignmentRepository;
import com.cstech.cms.repository.TariffTimeSlotRepository;
import com.cstech.cms.request.PricingQuoteRequest;
import com.cstech.cms.response.PricingQuoteResponse;
import com.cstech.cms.service.PricingEngine;
import com.cstech.cms.service.TariffService;
import com.cstech.cms.utility.TenantSecurityUtil;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.Cache;
import org.springframework.cache.CacheManager;
import org.springframework.context.annotation.Lazy;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Timer;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DateTimeException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PricingEngineImpl implements PricingEngine {
    private final SiteRepository siteRepository;
    private final TariffPlanAssignmentRepository assignmentRepository;
    private final TariffTimeSlotRepository timeSlotRepository;
    private final PricingSnapshotRepository snapshotRepository;
    private final CampaignUsageRepository campaignUsageRepository;
    private final TariffService tariffService;
    private final SurgePricingRuleRepository surgeRepository;
    private final PricingCampaignRepository campaignRepository;
    private final CacheManager cacheManager;
    private final MeterRegistry meterRegistry;

    @Autowired
    @Lazy
    private PricingEngineImpl self;

    @Override
    @Transactional(readOnly = true)
    public PricingQuoteResponse preview(PricingQuoteRequest request) {
        meterRegistry.counter("pricing_engine_preview_requests_total").increment();
        try {
            return calculate(request, false);
        } catch (RuntimeException ex) {
            meterRegistry.counter("pricing_engine_failures_total").increment();
            throw ex;
        }
    }

    @Override
    @Transactional
    public PricingQuoteResponse freeze(PricingQuoteRequest request) {
        if (request.getTransactionId() == null)
            throw new CustomException(HttpStatus.BAD_REQUEST, "transactionId is required to freeze pricing");
        meterRegistry.counter("pricing_engine_freeze_requests_total").increment();
        try {
            return snapshotRepository.findByTransactionId(request.getTransactionId()).map(this::toResponse).orElseGet(() -> calculate(request, true));
        } catch (RuntimeException ex) {
            meterRegistry.counter("pricing_engine_failures_total").increment();
            throw ex;
        }
    }

    @Override
    @Transactional(readOnly = true)
    public PricingSnapshot snapshot(Integer transactionId) {
        if (transactionId == null)
            throw new CustomException(HttpStatus.BAD_REQUEST, "transactionId is required");
        Long companyId = TenantSecurityUtil.currentCompanyIdOrFail();
        return snapshotRepository.findByTransactionIdAndCompanyId(transactionId, companyId)
                .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, "Pricing snapshot not found"));
    }

    private PricingQuoteResponse calculate(PricingQuoteRequest request, boolean persist) {
        Timer.Sample sample = Timer.start(meterRegistry);
        try {
        Long companyId = TenantSecurityUtil.currentCompanyIdOrFail();
        Site site = siteRepository.findByIdAndCompanyId(request.getSiteId(), companyId)
                .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, "Site not found"));
        ZoneId zone = zone(site.getTimezone());
        LocalDateTime sessionStart = request.getSessionStart() != null
                ? request.getSessionStart()
                : LocalDateTime.now(zone);
        Long locationId = site.getLocationId();
        PlanResolution planResolution = self.resolvePlan(companyId, request.getSiteId(), locationId, sessionStart);
        TariffPlan plan = planResolution.plan();
        TariffPlanAssignment assignment = planResolution.assignment();
        TariffTimeSlot slot = self.resolveTimeSlot(plan, sessionStart);
        BigDecimal baseRate = resolveBaseRate(plan, request.getSiteId());
        BigDecimal timeSlotRate = slot == null ? null : slot.getRatePerKwh();
        SurgeApplication surge = applySurge(timeSlotRate == null ? baseRate : timeSlotRate, companyId, plan, request);
        PricingCampaign selectedCampaign = self.selectCampaign(companyId, request, locationId, sessionStart);
        CampaignApplication campaign = applyCampaign(surge.rate(), selectedCampaign);
        BigDecimal finalRate = campaign.rate().setScale(4, RoundingMode.HALF_UP);
        String currency = plan == null ? "INR" : plan.getCurrency();
        String source = pricingSource(plan, slot);
        String pricingBreakdown = buildPricingBreakdown(baseRate, timeSlotRate, surge.multiplier(), campaign.discount(), finalRate, source);
        PricingQuoteResponse quote = buildResponse(null, plan, slot, finalRate, currency, source, sessionStart);

        if (!persist) return quote;

        PricingSnapshot snapshot = persistSnapshot(
                companyId,
                request,
                site,
                locationId,
                plan,
                assignment,
                surge,
                campaign,
                quote,
                sessionStart,
                pricingBreakdown
        );
        return buildResponse(snapshot.getId(), plan, slot, finalRate, currency, source, sessionStart);
        } finally {
            sample.stop(meterRegistry.timer("pricing_engine_calculation_time_seconds"));
        }
    }

    public TariffTimeSlot resolveTimeSlot(TariffPlan plan, LocalDateTime pricingTime) {
        return plan == null ? null : selectTimeSlot(plan.getId(), pricingTime.toLocalDate(), pricingTime.toLocalTime());
    }

    private BigDecimal resolveBaseRate(TariffPlan plan, Long siteId) {
        return plan == null ? tariffService.getActiveRatePerKwhForSite(siteId) : plan.getBaseRatePerKwh();
    }

    private SurgeApplication applySurge(BigDecimal rate, Long companyId, TariffPlan plan, PricingQuoteRequest request) {
        if (plan == null) return new SurgeApplication(null, rate, BigDecimal.ONE);
        SurgePricingRule surgeRule = self.selectSurge(companyId, plan.getId(), request);
        if (surgeRule == null) return new SurgeApplication(null, rate, BigDecimal.ONE);
        return new SurgeApplication(surgeRule.getId(), rate.multiply(surgeRule.getMultiplier()), surgeRule.getMultiplier());
    }

    private CampaignApplication applyCampaign(BigDecimal rate, PricingCampaign campaign) {
        BigDecimal rateBeforeCampaign = rate;
        if (campaign != null) {
            if (campaign.getPercentDiscount() != null) {
                rate = rate.multiply(BigDecimal.ONE.subtract(campaign.getPercentDiscount().movePointLeft(2)));
            }
            if (campaign.getFlatDiscountPerKwh() != null) {
                rate = rate.subtract(campaign.getFlatDiscountPerKwh());
            }
            rate = rate.max(BigDecimal.ZERO);
        }
        return new CampaignApplication(campaign == null ? null : campaign.getId(), rate, rateBeforeCampaign.subtract(rate));
    }

    private PricingSnapshot persistSnapshot(Long companyId, PricingQuoteRequest request, Site site, Long locationId,
                                            TariffPlan plan, TariffPlanAssignment assignment, SurgeApplication surge,
                                            CampaignApplication campaign, PricingQuoteResponse quote,
                                            LocalDateTime sessionStart, String pricingBreakdown) {
        PricingSnapshot snapshot = snapshotRepository.save(PricingSnapshot.builder()
                .companyId(companyId)
                .transactionId(request.getTransactionId())
                .siteId(request.getSiteId())
                .locationId(locationId)
                .planName(plan == null ? null : plan.getName())
                .assignmentScope(assignment == null ? null : assignment.getScope().name())
                .assignmentScopeId(assignment == null ? null : assignment.getScopeId())
                .siteTimezone(site.getTimezone())
                .sessionStart(sessionStart)
                .tariffPlanId(quote.getTariffPlanId())
                .tariffPlanVersion(quote.getTariffPlanVersion())
                .timeSlotId(quote.getTimeSlotId())
                .surgeRuleId(surge.ruleId())
                .campaignId(campaign.campaignId())
                .finalRatePerKwh(quote.getFinalRatePerKwh())
                .currency(quote.getCurrency())
                .pricingSource(quote.getPricingSource())
                .frozenAt(sessionStart)
                .calculationVersion(1)
                .pricingBreakdown(pricingBreakdown)
                .build());
        recordCampaignUsage(companyId, request, campaign, snapshot);
        return snapshot;
    }

    private void recordCampaignUsage(Long companyId, PricingQuoteRequest request, CampaignApplication campaign, PricingSnapshot snapshot) {
        Long campaignId = campaign.campaignId();
        if (campaignId == null || request.getTransactionId() == null) {
            return;
        }
        try {
            if (!campaignUsageRepository.existsByCompanyIdAndTransactionId(companyId, request.getTransactionId())) {
                campaignUsageRepository.save(CampaignUsage.builder()
                        .companyId(companyId)
                        .campaignId(campaignId)
                        .customerId(request.getCustomerId())
                        .transactionId(request.getTransactionId())
                        .usedAt(snapshot.getFrozenAt())
                        .build());
            }
        } catch (DataIntegrityViolationException ignored) {
            // duplicate usage for same transaction; keep freeze idempotent
        }
    }

    private PricingQuoteResponse buildResponse(Long snapshotId, TariffPlan plan, TariffTimeSlot slot, BigDecimal rate,
                                               String currency, String source, LocalDateTime pricingTime) {
        return PricingQuoteResponse.builder()
                .snapshotId(snapshotId)
                .tariffPlanId(plan == null ? null : plan.getId())
                .tariffPlanVersion(plan == null ? null : plan.getVersion())
                .timeSlotId(slot == null ? null : slot.getId())
                .finalRatePerKwh(rate)
                .currency(currency)
                .pricingSource(source)
                .quotedAt(pricingTime)
                .build();
    }

    private String pricingSource(TariffPlan plan, TariffTimeSlot slot) {
        return (plan == null ? PricingSource.LEGACY_FALLBACK : slot == null
                ? PricingSource.TARIFF_PLAN : PricingSource.TARIFF_PLAN_TIME_SLOT).name();
    }

    private String buildPricingBreakdown(BigDecimal baseRate, BigDecimal timeSlotRate, BigDecimal surgeMultiplier,
                                         BigDecimal campaignDiscount, BigDecimal finalRate, String source) {
        return "{\"baseRate\":%s,\"timeSlotRate\":%s,\"surgeMultiplier\":%s,\"campaignDiscount\":%s,\"finalRate\":%s,\"pricingSource\":\"%s\"}"
                .formatted(baseRate.toPlainString(), timeSlotRate == null ? "null" : timeSlotRate.toPlainString(),
                        surgeMultiplier.toPlainString(), campaignDiscount.toPlainString(), finalRate.toPlainString(), source);
    }

    public PlanResolution resolvePlan(Long companyId, Long siteId, Long locationId, LocalDateTime at) {
        for (ScopeId candidate : List.of(new ScopeId(PricingScope.SITE, siteId), new ScopeId(PricingScope.LOCATION, locationId), new ScopeId(PricingScope.GLOBAL, null))) {
            if (candidate.id == null && candidate.scope != PricingScope.GLOBAL) continue;
            TariffPlanAssignment assignment = self.resolveAssignment(companyId, candidate.scope, candidate.id, at);
            if (assignment != null) return new PlanResolution(assignment.getTariffPlan(), assignment);
        }
        return new PlanResolution(null, null);
    }

    public TariffPlanAssignment resolveAssignment(Long companyId, PricingScope scope, Long scopeId, LocalDateTime at) {
        String key = companyId + ":" + scope + ":" + scopeId + ":" + at;
        return cacheLookup("pricing_tariff_assignments", key, TariffPlanAssignment.class, () -> {
            List<TariffPlanAssignment> assignments = assignmentRepository.findApplicable(companyId, scope, scopeId, at, PageRequest.of(0, 1));
            return assignments.isEmpty() ? null : assignments.get(0);
        });
    }

    public TariffTimeSlot selectTimeSlot(Long planId, LocalDate date, LocalTime time) {
        String key = planId + ":" + date + ":" + time;
        return cacheLookup("pricing_time_slots", key, TariffTimeSlot.class, () -> {
            DayType type = switch (date.getDayOfWeek()) {
                case SATURDAY, SUNDAY -> DayType.WEEKEND;
                default -> DayType.WEEKDAY;
            };
            List<TariffTimeSlot> slots = timeSlotRepository.findEligible(planId, DayType.ALL, type, time, PageRequest.of(0, 1));
            return slots.isEmpty() ? null : slots.get(0);
        });
    }

    public SurgePricingRule selectSurge(Long companyId, Long planId, PricingQuoteRequest request) {
        String key = companyId + ":" + planId + ":" + request.getUtilizationPercent() + ":" + request.getActiveSessions();
        return cacheLookup("pricing_surge_rules", key, SurgePricingRule.class, () -> {
            List<SurgePricingRule> rules = surgeRepository.findEligible(planId, companyId, request.getUtilizationPercent(), request.getActiveSessions(), PageRequest.of(0, 1));
            return rules.isEmpty() ? null : rules.get(0);
        });
    }

    public PricingCampaign selectCampaign(Long companyId, PricingQuoteRequest request, Long locationId, LocalDateTime at) {
        String key = companyId + ":" + request.getSiteId() + ":" + locationId + ":" + request.getCustomerId() + ":" + request.getMembershipTier() + ":" + at;
        return cacheLookup("pricing_campaigns", key, PricingCampaign.class, () -> {
            List<PricingCampaign> campaigns = campaignRepository.findEligible(
                    companyId,
                    request.getSiteId(),
                    locationId,
                    request.getCustomerId(),
                    request.getMembershipTier(),
                    at,
                    PageRequest.of(0, 1)
            );
            return campaigns.isEmpty() ? null : campaigns.get(0);
        });
    }

    private <T> T cacheLookup(String cacheName, Object key, Class<T> type, java.util.function.Supplier<T> loader) {
        Cache cache = cacheManager.getCache(cacheName);
        if (cache == null) {
            meterRegistry.counter("pricing_engine_cache_misses_total", "cache", cacheName).increment();
            return loader.get();
        }
        Cache.ValueWrapper cached = cache.get(key);
        if (cached != null) {
            meterRegistry.counter("pricing_engine_cache_hits_total", "cache", cacheName).increment();
            return type.cast(cached.get());
        }
        meterRegistry.counter("pricing_engine_cache_misses_total", "cache", cacheName).increment();
        T value = loader.get();
        if (value != null) {
            cache.put(key, value);
        }
        return value;
    }

    private ZoneId zone(String timezone) {
        try {
            return timezone == null || timezone.isBlank() ? ZoneOffset.UTC : ZoneId.of(timezone);
        } catch (DateTimeException e) {
            return ZoneOffset.UTC;
        }
    }

    private PricingQuoteResponse toResponse(PricingSnapshot s) {
        return PricingQuoteResponse.builder().snapshotId(s.getId()).tariffPlanId(s.getTariffPlanId()).tariffPlanVersion(s.getTariffPlanVersion()).timeSlotId(s.getTimeSlotId()).finalRatePerKwh(s.getFinalRatePerKwh()).currency(s.getCurrency()).pricingSource(s.getPricingSource()).quotedAt(s.getFrozenAt()).build();
    }

    private record ScopeId(PricingScope scope, Long id) {
    }

    private record PlanResolution(TariffPlan plan, TariffPlanAssignment assignment) {
    }

    private record SurgeApplication(Long ruleId, BigDecimal rate, BigDecimal multiplier) {
    }

    private record CampaignApplication(Long campaignId, BigDecimal rate, BigDecimal discount) {
    }
}
