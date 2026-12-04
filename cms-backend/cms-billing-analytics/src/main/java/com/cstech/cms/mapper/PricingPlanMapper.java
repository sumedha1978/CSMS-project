package com.cstech.cms.mapper;

import com.cstech.cms.entity.TariffPlan;
import com.cstech.cms.request.PricingPlanRequest;
import com.cstech.cms.response.PricingPlanResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.NullValuePropertyMappingStrategy;

import java.util.List;

@Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface PricingPlanMapper {

    @Mapping(source = "id", target = "id")
    @Mapping(source = "name", target = "name")
    @Mapping(source = "baseRatePerKwh", target = "baseRatePerKwh")
    @Mapping(source = "currency", target = "currency")
    @Mapping(source = "active", target = "active")
    @Mapping(source = "effectiveFrom", target = "effectiveFrom")
    @Mapping(source = "effectiveTo", target = "effectiveTo")
    @Mapping(source = "version", target = "version")
    PricingPlanResponse toResponse(TariffPlan entity);

    List<PricingPlanResponse> toResponseList(List<TariffPlan> entities);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "companyId", ignore = true)
    @Mapping(source = "name", target = "name")
    @Mapping(source = "baseRatePerKwh", target = "baseRatePerKwh")
    @Mapping(source = "currency", target = "currency")
    @Mapping(source = "active", target = "active")
    @Mapping(source = "effectiveFrom", target = "effectiveFrom")
    @Mapping(source = "effectiveTo", target = "effectiveTo")
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    TariffPlan toEntity(PricingPlanRequest request);
}