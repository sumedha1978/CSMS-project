package com.cstech.cms.mapper;

import com.cstech.cms.dto.connector.ConnectorStatusResponse;
import com.cstech.cms.entity.ConnectorStatus;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ConnectorMapper {

    ConnectorMapper INSTANCE = Mappers.getMapper(ConnectorMapper.class);

    @Mapping(source = "companyId", target = "companyId")
    @Mapping(source = "siteId", target = "siteId")
    @Mapping(source = "chargerId", target = "chargerId")
    @Mapping(source = "connectorId", target = "connectorId")
    @Mapping(source = "status", target = "status")
    @Mapping(source = "errorCode", target = "errorCode")
    @Mapping(source = "vendorErrorCode", target = "vendorErrorCode")
    @Mapping(source = "lastStatusUpdate", target = "lastStatusUpdate")
    @Mapping(source = "connectorType", target = "connectorType")
    ConnectorStatusResponse connectorStatusToConnectorStatusResponse(ConnectorStatus connectorStatus);

    List<ConnectorStatusResponse> connectorStatusListToConnectorStatusResponseList(List<ConnectorStatus> connectorStatusList);
}
