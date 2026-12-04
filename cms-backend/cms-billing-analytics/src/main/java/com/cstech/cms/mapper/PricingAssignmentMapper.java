package com.cstech.cms.mapper;

import com.cstech.cms.entity.TariffPlanAssignment;
import com.cstech.cms.response.PricingAssignmentResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.NullValuePropertyMappingStrategy;

import java.util.List;

@Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface PricingAssignmentMapper {

    @Mapping(source = "id", target = "id")
    @Mapping(source = "companyId", target = "companyId")
    @Mapping(source = "tariffPlan.id", target = "tariffPlanId")
    @Mapping(source = "scope", target = "scope")
    @Mapping(source = "scopeId", target = "scopeId")
    @Mapping(source = "active", target = "active")
    @Mapping(source = "effectiveFrom", target = "effectiveFrom")
    @Mapping(source = "effectiveTo", target = "effectiveTo")
    @Mapping(source = "priority", target = "priority")
    @Mapping(source = "createdAt", target = "createdAt")
    PricingAssignmentResponse toResponse(TariffPlanAssignment entity);

    List<PricingAssignmentResponse> toResponseList(List<TariffPlanAssignment> entities);
}
