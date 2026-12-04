package com.cstech.cms.service;

import com.cstech.cms.entity.PricingSnapshot;
import com.cstech.cms.request.PricingQuoteRequest;
import com.cstech.cms.response.PricingQuoteResponse;

public interface PricingEngine {
    PricingQuoteResponse preview(PricingQuoteRequest request);
    PricingQuoteResponse freeze(PricingQuoteRequest request);
    PricingSnapshot snapshot(Integer transactionId);
}
