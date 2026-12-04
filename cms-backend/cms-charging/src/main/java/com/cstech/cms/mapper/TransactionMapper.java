package com.cstech.cms.mapper;

import com.cstech.cms.entity.ChargingTransaction;
import com.cstech.cms.response.TransactionResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.NullValuePropertyMappingStrategy;
import org.mapstruct.factory.Mappers;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface TransactionMapper {

    TransactionMapper INSTANCE = Mappers.getMapper(TransactionMapper.class);

    @Mapping(source = "id", target = "id")
    @Mapping(source = "chargerId", target = "chargerId")
    @Mapping(source = "connectorId", target = "connectorId")
    @Mapping(source = "transactionId", target = "transactionId")
    @Mapping(source = "customerId", target = "customerId")
    @Mapping(source = "meterStart", target = "meterStart")
    @Mapping(source = "meterStop", target = "meterStop")
    @Mapping(source = "startTime", target = "startTime")
    @Mapping(source = "endTime", target = "endTime")
    @Mapping(source = "energyConsumedKwh", target = "energyConsumedKwh")
    @Mapping(source = "stopReason", target = "stopReason")
    @Mapping(target = "totalAmount", expression = "java(resolveTotalAmount(entity))")
    @Mapping(source = "state", target = "state")
    TransactionResponse transactionEntityToTransactionResponse(ChargingTransaction entity);

    default BigDecimal resolveTotalAmount(ChargingTransaction entity) {
        BigDecimal storedAmount = entity.getTotalAmount();
        if (storedAmount != null && storedAmount.signum() != 0) {
            return storedAmount;
        }

        if (entity.getEnergyConsumedKwh() == null || entity.getFrozenRatePerKwh() == null) {
            return storedAmount;
        }

        return BigDecimal.valueOf(entity.getEnergyConsumedKwh())
                .multiply(entity.getFrozenRatePerKwh())
                .setScale(2, RoundingMode.HALF_UP);
    }
}
