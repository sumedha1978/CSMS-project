package com.cstech.cms.mapper;

import com.cstech.cms.entity.SurgePricingRule;
import com.cstech.cms.response.SurgePricingRuleResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.NullValuePropertyMappingStrategy;

import java.util.List;

@Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface SurgePricingRuleMapper {

    @Mapping(source = "id", target = "id")
    @Mapping(source = "tariffPlan.id", target = "tariffPlanId")
    @Mapping(source = "minUtilizationPercent", target = "minUtilizationPercent")
    @Mapping(source = "minActiveSessions", target = "minActiveSessions")
    @Mapping(source = "multiplier", target = "multiplier")
    @Mapping(source = "enabled", target = "enabled")
    SurgePricingRuleResponse toResponse(SurgePricingRule entity);

    List<SurgePricingRuleResponse> toResponseList(List<SurgePricingRule> entities);
}
