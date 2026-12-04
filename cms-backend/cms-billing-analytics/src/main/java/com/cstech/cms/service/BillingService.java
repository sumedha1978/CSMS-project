package com.cstech.cms.service;

import com.cstech.cms.dto.billing.CustomerBillingHistoryResponse;
import com.cstech.cms.dto.billing.InvoiceResponse;
import com.cstech.cms.request.BillingFilterRequest;
import com.cstech.cms.response.BillingRecordResponse;
import com.cstech.cms.response.PageResponse;

import java.util.List;

public interface BillingService {

    BillingRecordResponse generateBill(Integer transactionId);

    List<BillingRecordResponse> getAllBills();

    InvoiceResponse getInvoiceByTransaction(Integer transactionId);

    CustomerBillingHistoryResponse getCustomerBillingHistory(Long customerId);

    PageResponse<BillingRecordResponse> searchBills(BillingFilterRequest req);

    void exportBills(BillingFilterRequest req, jakarta.servlet.http.HttpServletResponse response) throws java.io.IOException;
}
