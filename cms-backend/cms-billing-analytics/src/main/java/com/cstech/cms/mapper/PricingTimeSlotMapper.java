package com.cstech.cms.mapper;

import com.cstech.cms.entity.TariffTimeSlot;
import com.cstech.cms.response.PricingTimeSlotResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.NullValuePropertyMappingStrategy;

import java.util.List;

@Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface PricingTimeSlotMapper {

    @Mapping(source = "id", target = "id")
    @Mapping(source = "tariffPlan.id", target = "tariffPlanId")
    @Mapping(source = "dayType", target = "dayType")
    @Mapping(source = "startTime", target = "startTime")
    @Mapping(source = "endTime", target = "endTime")
    @Mapping(source = "ratePerKwh", target = "ratePerKwh")
    @Mapping(source = "priority", target = "priority")
    @Mapping(source = "enabled", target = "enabled")
    @Mapping(source = "createdAt", target = "createdAt")
    PricingTimeSlotResponse toResponse(TariffTimeSlot entity);

    List<PricingTimeSlotResponse> toResponseList(List<TariffTimeSlot> entities);
}
