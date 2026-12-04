package com.cstech.cms.mapper;

import com.cstech.cms.dto.charger.ChargerSearchResponse;
import com.cstech.cms.dto.charger.ChargerResponse;
import com.cstech.cms.entity.Charger;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.NullValuePropertyMappingStrategy;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface ChargerMapper {

    ChargerMapper INSTANCE = Mappers.getMapper(ChargerMapper.class);

    @Mapping(source = "id", target = "chargerId")
    @Mapping(source = "state", target = "state")
    @Mapping(source = "capacityKw", target = "capacityKw")
    @Mapping(source = "companyId", target = "companyId")
    @Mapping(source = "siteId", target = "siteId")
    ChargerResponse chargerEntityToChargerResponse(Charger charger);


    List<ChargerResponse> chargerEntityListToChargerResponseList(List<Charger> chargerList);

    @Mapping(source = "id", target = "chargerId")
    @Mapping(source = "companyId", target = "companyId")
    @Mapping(source = "siteId", target = "siteId")
    ChargerSearchResponse chargerEntityToChargerSearchResponse(Charger charger);
}
