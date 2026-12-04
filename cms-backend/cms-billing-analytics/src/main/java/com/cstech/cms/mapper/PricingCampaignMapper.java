package com.cstech.cms.mapper;

import com.cstech.cms.entity.PricingCampaign;
import com.cstech.cms.response.PricingCampaignResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.NullValuePropertyMappingStrategy;

import java.util.List;

@Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface PricingCampaignMapper {

    @Mapping(source = "id", target = "id")
    @Mapping(source = "name", target = "name")
    @Mapping(source = "siteId", target = "siteId")
    @Mapping(source = "locationId", target = "locationId")
    @Mapping(source = "customerId", target = "customerId")
    @Mapping(source = "membershipTier", target = "membershipTier")
    @Mapping(source = "percentDiscount", target = "percentDiscount")
    @Mapping(source = "flatDiscountPerKwh", target = "flatDiscountPerKwh")
    @Mapping(source = "startsAt", target = "startsAt")
    @Mapping(source = "endsAt", target = "endsAt")
    @Mapping(source = "active", target = "active")
    @Mapping(source = "priority", target = "priority")
    PricingCampaignResponse toResponse(PricingCampaign entity);

    List<PricingCampaignResponse> toResponseList(List<PricingCampaign> entities);
}
