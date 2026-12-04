package com.cstech.cms.mapper;

import com.cstech.cms.entity.Alert;
import com.cstech.cms.request.AlertRequest;
import com.cstech.cms.response.AlertResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.NullValuePropertyMappingStrategy;
import org.mapstruct.factory.Mappers;

@Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface AlertMapper {
    AlertMapper Instance = Mappers.getMapper(AlertMapper.class);

    @Mapping(source = "companyId", target = "companyId")
    @Mapping(source = "chargerId", target = "chargerId")
    @Mapping(source = "connectorId", target = "connectorId")
    @Mapping(source = "transactionId", target = "transactionId")
    @Mapping(source = "errorCode", target = "errorCode")
    @Mapping(source = "message", target = "message")
    @Mapping(source = "severity", target = "severity")
    @Mapping(source = "type", target = "type")
    Alert alertRequestToAlertEntity(AlertRequest alertRequest);

    @Mapping(source = "id", target = "id")
    @Mapping(source = "companyId", target = "companyId")
    @Mapping(source = "siteId", target = "siteId")
    @Mapping(source = "chargerId", target = "chargerId")
    @Mapping(source = "connectorId", target = "connectorId")
    @Mapping(source = "transactionId", target = "transactionId")
    @Mapping(source = "errorCode", target = "errorCode")
    @Mapping(source = "message", target = "message")
    @Mapping(source = "severity", target = "severity")
    @Mapping(source = "type", target = "type")
    AlertResponse alertEntityToAlertResponse(Alert alert);

    @Mapping(source = "companyId", target = "companyId")
    @Mapping(source = "chargerId", target = "chargerId", ignore = true)
    @Mapping(source = "connectorId", target = "connectorId",ignore = true)
    @Mapping(source = "transactionId", target = "transactionId",ignore = true)
    @Mapping(source = "errorCode", target = "errorCode", ignore = true)
    @Mapping(source = "message", target = "message",ignore = true)
    @Mapping(source = "severity", target = "severity", ignore = true)
    @Mapping(source = "type", target = "type", ignore = true)
    @Mapping(source = "resolved", target = "resolved")
    @Mapping(source = "resolvedAt", target = "resolvedAt")
    @Mapping(source = "resolvedReason", target = "resolvedReason")
    AlertRequest alertEntityToAlertRequest(Alert alert);
}
