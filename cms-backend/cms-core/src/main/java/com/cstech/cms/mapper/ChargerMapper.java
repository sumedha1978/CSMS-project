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
    @Mapping(source = "vendor", target = "vendor")
    @Mapping(source = "model", target = "model")
    @Mapping(source = "enabled", target = "enabled")
    @Mapping(source = "state", target = "state")
    @Mapping(source = "connectionStatus", target = "connectionStatus")
    @Mapping(source = "lastHeartbeat", target = "lastHeartbeat")
    @Mapping(source = "chargerPointSerialNumber", target = "chargerPointSerialNumber")
    @Mapping(source = "iccid", target = "iccid")
    @Mapping(source = "capacityKw", target = "capacityKw")
    @Mapping(source = "companyId", target = "companyId")
    @Mapping(source = "siteId", target = "siteId")
    ChargerResponse chargerEntityToChargerResponse(Charger charger);


    @Mapping(source = "id", target = "chargerId")
    @Mapping(source = "vendor", target = "vendor")
    @Mapping(source = "model", target = "model")
    @Mapping(source = "enabled", target = "enabled")
    @Mapping(source = "state", target = "state")
    @Mapping(source = "connectionStatus", target = "connectionStatus")
    @Mapping(source = "lastHeartbeat", target = "lastHeartbeat")
    @Mapping(source = "chargerPointSerialNumber", target = "chargerPointSerialNumber")
    @Mapping(source = "iccid", target = "iccid")
    @Mapping(source = "capacityKw", target = "capacityKw")
    @Mapping(source = "authToken", target = "authToken")
    @Mapping(source = "companyId", target = "companyId")
    @Mapping(source = "siteId", target = "siteId")
    List<ChargerResponse> chargerEntityListToChargerResponseList(List<Charger> chargerList);

    @Mapping(source = "id", target = "chargerId")
    @Mapping(source = "companyId", target = "companyId")
    @Mapping(source = "siteId", target = "siteId")
    ChargerSearchResponse chargerEntityToChargerSearchResponse(Charger charger);
}
