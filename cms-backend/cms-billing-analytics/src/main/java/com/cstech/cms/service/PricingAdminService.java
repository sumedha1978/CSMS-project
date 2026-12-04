package com.cstech.cms.service;

import com.cstech.cms.entity.PricingCampaign;
import com.cstech.cms.entity.SurgePricingRule;
import com.cstech.cms.entity.TariffPlan;
import com.cstech.cms.entity.TariffPlanAssignment;
import com.cstech.cms.entity.TariffTimeSlot;
import com.cstech.cms.enums.DayType;
import com.cstech.cms.enums.PricingScope;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.mapper.PricingAssignmentMapper;
import com.cstech.cms.mapper.PricingCampaignMapper;
import com.cstech.cms.mapper.PricingPlanMapper;
import com.cstech.cms.mapper.PricingTimeSlotMapper;
import com.cstech.cms.mapper.SurgePricingRuleMapper;
import com.cstech.cms.repository.PricingCampaignRepository;
import com.cstech.cms.repository.SiteRepository;
import com.cstech.cms.repository.SurgePricingRuleRepository;
import com.cstech.cms.repository.TariffPlanAssignmentRepository;
import com.cstech.cms.repository.TariffPlanRepository;
import com.cstech.cms.repository.TariffTimeSlotRepository;
import com.cstech.cms.request.PricingAssignmentRequest;
import com.cstech.cms.request.PricingCampaignRequest;
import com.cstech.cms.request.PricingPlanRequest;
import com.cstech.cms.request.PricingTimeSlotRequest;
import com.cstech.cms.request.SurgePricingRuleRequest;
import com.cstech.cms.response.PricingAssignmentResponse;
import com.cstech.cms.response.PricingCampaignResponse;
import com.cstech.cms.response.PricingPlanResponse;
import com.cstech.cms.response.PricingTimeSlotResponse;
import com.cstech.cms.response.SurgePricingRuleResponse;
import com.cstech.cms.utility.TenantSecurityUtil;
import lombok.RequiredArgsConstructor;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Caching;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class PricingAdminService {
    private final TariffPlanRepository planRepository;
    private final TariffPlanAssignmentRepository assignmentRepository;
    private final TariffTimeSlotRepository slotRepository;
    private final SurgePricingRuleRepository surgeRepository;
    private final PricingCampaignRepository campaignRepository;
    private final SiteRepository siteRepository;
    
    private final PricingPlanMapper planMapper;
    private final PricingAssignmentMapper assignmentMapper;
    private final PricingTimeSlotMapper timeSlotMapper;
    private final SurgePricingRuleMapper surgeMapper;
    private final PricingCampaignMapper campaignMapper;
    @PersistenceContext
    private EntityManager entityManager;


    @Transactional
    @Caching(evict = {
            @CacheEvict(value = "pricing_tariff_plans", allEntries = true),
            @CacheEvict(value = "pricing_tariff_assignments", allEntries = true),
            @CacheEvict(value = "pricing_time_slots", allEntries = true),
            @CacheEvict(value = "pricing_surge_rules", allEntries = true),
            @CacheEvict(value = "pricing_campaigns", allEntries = true)
    })
    public PricingPlanResponse savePlan(Long id, PricingPlanRequest r) {
        Long c = company();
        validateEffectiveDateRange(r.getEffectiveFrom(), r.getEffectiveTo());
        if (id == null) {
            TariffPlan p = new TariffPlan();
            p.setCompanyId(c);
            p.setName(r.getName());
            p.setBaseRatePerKwh(r.getBaseRatePerKwh());
            p.setCurrency(r.getCurrency().toUpperCase());
            p.setEffectiveFrom(r.getEffectiveFrom());
            p.setEffectiveTo(r.getEffectiveTo());
            p.setActive(r.getActive());
            return planMapper.toResponse(planRepository.save(p));
        }

        TariffPlan source = planRepository.findByIdAndCompanyId(id, c)
                .orElseThrow(() -> notFound("Tariff plan"));

        source.setActive(false);
        planRepository.save(source);

        TariffPlan saved = planRepository.save(TariffPlan.builder()
                .companyId(c)
                .name(r.getName())
                .baseRatePerKwh(r.getBaseRatePerKwh())
                .currency(r.getCurrency().toUpperCase())
                .effectiveFrom(r.getEffectiveFrom())
                .effectiveTo(r.getEffectiveTo())
                .active(r.getActive())
                .version(source.getVersion() + 1)
                .build());

        cloneAssignments(source, saved);
        cloneTimeSlots(source, saved);
        cloneSurgeRules(source, saved);

        return planMapper.toResponse(saved);
    }

    private void cloneAssignments(TariffPlan source, TariffPlan target) {
        assignmentRepository.saveAll(
                assignmentRepository.findByTariffPlanIdAndCompanyId(source.getId(), source.getCompanyId())
                        .stream()
                        .map(assignment -> TariffPlanAssignment.builder()
                                .companyId(assignment.getCompanyId())
                                .tariffPlan(target)
                                .scope(assignment.getScope())
                                .scopeId(assignment.getScopeId())
                                .active(assignment.getActive())
                                .effectiveFrom(assignment.getEffectiveFrom())
                                .effectiveTo(assignment.getEffectiveTo())
                                .priority(assignment.getPriority())
                                .build())
                        .toList()
        );
    }

    private void cloneTimeSlots(TariffPlan source, TariffPlan target) {
        slotRepository.saveAll(
                slotRepository.findByTariffPlanId(source.getId())
                        .stream()
                        .map(slot -> TariffTimeSlot.builder()
                                .tariffPlan(target)
                                .dayType(slot.getDayType())
                                .startTime(slot.getStartTime())
                                .endTime(slot.getEndTime())
                                .ratePerKwh(slot.getRatePerKwh())
                                .priority(slot.getPriority())
                                .enabled(slot.getEnabled())
                                .build())
                        .toList()
        );
    }

    private void cloneSurgeRules(TariffPlan source, TariffPlan target) {
        surgeRepository.saveAll(
                surgeRepository.findByTariffPlanIdAndCompanyId(source.getId(), source.getCompanyId())
                        .stream()
                        .map(rule -> SurgePricingRule.builder()
                                .companyId(rule.getCompanyId())
                                .tariffPlan(target)
                                .minUtilizationPercent(rule.getMinUtilizationPercent())
                                .minActiveSessions(rule.getMinActiveSessions())
                                .multiplier(rule.getMultiplier())
                                .enabled(rule.getEnabled())
                                .build())
                        .toList()
        );
    }

    @Transactional
    @Caching(evict = {
            @CacheEvict(value = "pricing_tariff_plans", allEntries = true),
            @CacheEvict(value = "pricing_tariff_assignments", allEntries = true),
            @CacheEvict(value = "pricing_time_slots", allEntries = true),
            @CacheEvict(value = "pricing_surge_rules", allEntries = true),
            @CacheEvict(value = "pricing_campaigns", allEntries = true)
    })
    public PricingAssignmentResponse saveAssignment(Long id, PricingAssignmentRequest r) {
        Long c = company();
        validateScope(c, r.getScope(), r.getScopeId());
        validateEffectiveDateRange(r.getEffectiveFrom(), r.getEffectiveTo());
        validateAssignmentOverlap(c, id, r);
        TariffPlan p = planRepository.findByIdAndCompanyId(r.getTariffPlanId(), c).orElseThrow(() -> notFound("Tariff plan"));
        TariffPlanAssignment a = id == null ? new TariffPlanAssignment() : assignmentRepository.findByIdAndCompanyId(id, c).orElseThrow(() -> notFound("Assignment"));
        a.setCompanyId(c);
        a.setTariffPlan(p);
        a.setScope(r.getScope());
        a.setScopeId(r.getScopeId());
        a.setEffectiveFrom(r.getEffectiveFrom());
        a.setEffectiveTo(r.getEffectiveTo());
        a.setPriority(r.getPriority());
        a.setActive(r.getActive());
        TariffPlanAssignment saved = assignmentRepository.save(a);
        return assignmentMapper.toResponse(saved);
    }

    @Transactional
    @Caching(evict = {
            @CacheEvict(value = "pricing_tariff_plans", allEntries = true),
            @CacheEvict(value = "pricing_tariff_assignments", allEntries = true),
            @CacheEvict(value = "pricing_time_slots", allEntries = true),
            @CacheEvict(value = "pricing_surge_rules", allEntries = true),
            @CacheEvict(value = "pricing_campaigns", allEntries = true)
    })
    public PricingTimeSlotResponse saveSlot(Long id, Long planId, PricingTimeSlotRequest r) {
        Long c = company();
        TariffPlan p = planRepository.findByIdAndCompanyId(planId, c).orElseThrow(() -> notFound("Tariff plan"));
        validateTimeSlotConfiguration(planId, id, r);
        TariffTimeSlot s = id == null ? new TariffTimeSlot() : slotRepository.findByIdAndTariffPlanCompanyId(id, c).orElseThrow(() -> notFound("Time slot"));
        s.setTariffPlan(p);
        s.setDayType(r.getDayType());
        s.setStartTime(r.getStartTime());
        s.setEndTime(r.getEndTime());
        s.setRatePerKwh(r.getRatePerKwh());
        s.setPriority(r.getPriority());
        s.setEnabled(r.getEnabled());
        TariffTimeSlot saved = slotRepository.save(s);
        return timeSlotMapper.toResponse(saved);
    }

    @Transactional
    @Caching(evict = {
            @CacheEvict(value = "pricing_tariff_plans", allEntries = true),
            @CacheEvict(value = "pricing_tariff_assignments", allEntries = true),
            @CacheEvict(value = "pricing_time_slots", allEntries = true),
            @CacheEvict(value = "pricing_surge_rules", allEntries = true),
            @CacheEvict(value = "pricing_campaigns", allEntries = true)
    })
    public SurgePricingRuleResponse saveSurge(SurgePricingRuleRequest request) {

        Long companyId = company();

        TariffPlan tariffPlan = planRepository
                .findByIdAndCompanyId(request.getTariffPlanId(), companyId)
                .orElseThrow(() -> notFound("Tariff plan"));

        validateDuplicateSurgeRule(companyId, request);

        SurgePricingRule surgeRule = SurgePricingRule.builder()
                .companyId(companyId)
                .tariffPlan(tariffPlan)
                .minUtilizationPercent(request.getMinUtilizationPercent())
                .minActiveSessions(request.getMinActiveSessions())
                .multiplier(request.getMultiplier())
                .enabled(request.getEnabled())
                .build();

        return surgeMapper.toResponse(
                surgeRepository.save(surgeRule)
        );
    }

    private void validateDuplicateSurgeRule(Long companyId,
                                            SurgePricingRuleRequest request) {

        boolean exists =
                surgeRepository.existsByTariffPlanIdAndCompanyIdAndMinUtilizationPercentAndMinActiveSessions(
                        request.getTariffPlanId(),
                        companyId,
                        request.getMinUtilizationPercent(),
                        request.getMinActiveSessions());

        if (exists) {
            throw new CustomException(
                    HttpStatus.CONFLICT,
                    "A surge pricing rule with the same thresholds already exists.");
        }
    }

    @Transactional
    @Caching(evict = {
            @CacheEvict(value = "pricing_tariff_plans", allEntries = true),
            @CacheEvict(value = "pricing_tariff_assignments", allEntries = true),
            @CacheEvict(value = "pricing_time_slots", allEntries = true),
            @CacheEvict(value = "pricing_surge_rules", allEntries = true),
            @CacheEvict(value = "pricing_campaigns", allEntries = true)
    })
    public PricingCampaignResponse saveCampaign(Long id, PricingCampaignRequest r) {
        Long c = company();
        if (r.getSiteId() != null) validateScope(c, PricingScope.SITE, r.getSiteId());
        validateEffectiveDateRange(r.getStartsAt(), r.getEndsAt());
        PricingCampaign x = id == null ? new PricingCampaign() : campaignRepository.findById(id).filter(v -> c.equals(v.getCompanyId())).orElseThrow(() -> notFound("Campaign"));
        x.setCompanyId(c);
        x.setName(r.getName());
        x.setSiteId(r.getSiteId());
        x.setLocationId(r.getLocationId());
        x.setCustomerId(r.getCustomerId());
        x.setMembershipTier(r.getMembershipTier());
        x.setPercentDiscount(r.getPercentDiscount());
        x.setFlatDiscountPerKwh(r.getFlatDiscountPerKwh());
        x.setStartsAt(r.getStartsAt());
        x.setEndsAt(r.getEndsAt());
        x.setActive(r.getActive());
        x.setPriority(r.getPriority());
        PricingCampaign saved = campaignRepository.save(x);
        return campaignMapper.toResponse(saved);
    }

    private void validateAssignmentOverlap(
            Long companyId,
            Long assignmentId,
            PricingAssignmentRequest request) {

        CriteriaBuilder cb = entityManager.getCriteriaBuilder();
        CriteriaQuery<Long> cq = cb.createQuery(Long.class);
        Root<TariffPlanAssignment> a = cq.from(TariffPlanAssignment.class);

        Predicate predicate = cb.and(
                cb.equal(a.get("companyId"), companyId),
                cb.equal(a.get("scope"), request.getScope()),
                request.getScopeId() == null
                        ? cb.isNull(a.get("scopeId"))
                        : cb.equal(a.get("scopeId"), request.getScopeId()),
                cb.isTrue(a.get("active"))
        );

        if (assignmentId != null) {
            predicate = cb.and(predicate, cb.notEqual(a.get("id"), assignmentId));
        }

        Predicate effectivePeriod = cb.and(
                cb.or(
                        cb.isNull(a.<LocalDateTime>get("effectiveTo")),
                        cb.greaterThanOrEqualTo(a.<LocalDateTime>get("effectiveTo"), request.getEffectiveFrom())
                ),
                request.getEffectiveTo() == null
                        ? cb.conjunction()
                        : cb.lessThanOrEqualTo(a.<LocalDateTime>get("effectiveFrom"), request.getEffectiveTo())
        );

        cq.select(cb.count(a)).where(cb.and(predicate, effectivePeriod));

        boolean exists = entityManager.createQuery(cq).getSingleResult() > 0;

        if (exists) {
            throw new CustomException(
                    HttpStatus.CONFLICT,
                    "Another tariff assignment already exists for the selected scope and effective period.");
        }
    }

    private void validateEffectiveDateRange(LocalDateTime effectiveFrom, LocalDateTime effectiveTo) {
        if (effectiveFrom != null && effectiveTo != null && effectiveTo.isBefore(effectiveFrom)) {
            throw new CustomException(
                    HttpStatus.CONFLICT,
                    "Effective end date must be on or after effective start date."
            );
        }
    }

    @Transactional(readOnly = true)
    public List<PricingPlanResponse> plans() {
        List<TariffPlan> plans = planRepository.findByCompanyIdOrderByCreatedAtDesc(company());
        return planMapper.toResponseList(plans);
    }

    private Long company() {
        Long c = TenantSecurityUtil.currentCompanyIdOrFail();
        if (c == null)
            throw new CustomException(HttpStatus.BAD_REQUEST, "Select company before pricing administration");
        return c;
    }

    private void validateScope(Long c, PricingScope scope, Long id) {
        if (scope == PricingScope.GLOBAL) {
            if (id != null)
                throw new CustomException(HttpStatus.BAD_REQUEST, "Global assignment must not have scopeId");
            return;
        }
        if (id == null) throw new CustomException(HttpStatus.BAD_REQUEST, "scopeId is required");
        if (scope == PricingScope.SITE && !siteRepository.findByIdAndCompanyIdAndIsDeletedFalse(id, c).isPresent())
            throw notFound("Site");
    }

    private CustomException notFound(String x) {
        return new CustomException(HttpStatus.NOT_FOUND, x + " not found");
    }

    private void validateTimeSlotConfiguration(
            Long planId,
            Long slotId,
            PricingTimeSlotRequest request) {

        if (request.getStartTime().equals(request.getEndTime())) {
            throw new CustomException(
                    HttpStatus.CONFLICT,
                    "A 24-hour time slot definition is not allowed."
            );
        }

        List<TariffTimeSlot> existingSlots = slotId == null
                ? slotRepository.findByTariffPlanId(planId)
                : slotRepository.findByTariffPlanIdAndIdNotOrderByPriorityDescIdDesc(planId, slotId);

        for (TariffTimeSlot slot : existingSlots) {
            if (!isSameDayType(slot.getDayType(), request.getDayType())) {
                continue;
            }

            if (isTimeOverlap(
                    slot.getStartTime(),
                    slot.getEndTime(),
                    request.getStartTime(),
                    request.getEndTime())) {
                if (Objects.equals(slot.getPriority(), request.getPriority())) {
                    throw new CustomException(
                            HttpStatus.CONFLICT,
                            "Overlapping time slots cannot share the same priority."
                    );
                }
            }
        }
    }

    private boolean isSameDayType(DayType existing, DayType incoming) {

        if (existing == DayType.ALL || incoming == DayType.ALL) {
            return true;
        }

        return existing == incoming;
    }

    private boolean isTimeOverlap(
            LocalTime start1,
            LocalTime end1,
            LocalTime start2,
            LocalTime end2) {

        return expandRanges(start1, end1)
                .stream()
                .anyMatch(first ->
                        expandRanges(start2, end2)
                                .stream()
                                .anyMatch(second ->
                                        first[0] < second[1] &&
                                                second[0] < first[1]
                                ));
    }

    private List<int[]> expandRanges(LocalTime start, LocalTime end) {

        int startMinute = start.getHour() * 60 + start.getMinute();
        int endMinute = end.getHour() * 60 + end.getMinute();

        if (startMinute < endMinute) {
            return List.of(new int[]{startMinute, endMinute});
        }

        if (startMinute == endMinute) {
            return List.of(new int[]{0, 24 * 60});
        }

        return List.of(
                new int[]{startMinute, 24 * 60},
                new int[]{0, endMinute}
        );
    }
}
