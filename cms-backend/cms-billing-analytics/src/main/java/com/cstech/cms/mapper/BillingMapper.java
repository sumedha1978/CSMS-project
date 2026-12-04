package com.cstech.cms.mapper;

import com.cstech.cms.dto.billing.InvoiceResponse;
import com.cstech.cms.entity.BillingRecord;
import com.cstech.cms.response.BillingRecordResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.NullValuePropertyMappingStrategy;

import java.util.List;

@Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface BillingMapper {

    @Mapping(target = "invoiceId", source = "id")
    @Mapping(target = "transactionId", source = "transactionId")
    @Mapping(target = "customerId", source = "customerId")
    @Mapping(target = "energyKwh", source = "energyKwh")
    @Mapping(target = "ratePerKwh", source = "ratePerKwh")
    @Mapping(target = "totalAmount", source = "totalAmount")
    @Mapping(target = "billedAt", source = "billedAt")
    @Mapping(target = "status", source = "status")
    InvoiceResponse BillingEntityToInvoiceResponse(BillingRecord record);

    @Mapping(target = "id", source = "id")
    @Mapping(target = "companyId", source = "companyId")
    @Mapping(target = "siteId", source = "siteId")
    @Mapping(target = "transactionId", source = "transactionId")
    @Mapping(target = "energyKwh", source = "energyKwh")
    @Mapping(target = "ratePerKwh", source = "ratePerKwh")
    @Mapping(target = "totalAmount", source = "totalAmount")
    @Mapping(target = "billedAt", source = "billedAt")
    @Mapping(target = "customerId", source = "customerId")
    @Mapping(target = "status", source = "status")
    @Mapping(target = "currency", source = "currency")
    BillingRecordResponse BillingEntityToBillingRecordResponse(BillingRecord record);

    List<InvoiceResponse> BillingEntityListToInvoiceResponseList(List<BillingRecord> records);
    List<BillingRecordResponse> BillingEntityListToBillingRecordResponseList(List<BillingRecord> record);
}
