package com.cstech.cms.service;

import com.cstech.cms.entity.ChargingTransaction;
import org.springframework.stereotype.Service;

@Service
public class TransactionStateService {

    public void assertActive(ChargingTransaction tx) {
        if (tx.getEndTime() != null) {
            throw new IllegalStateException("Transaction already stopped");
        }
    }

    public void assertCanStart(ChargingTransaction existing) {
        if (existing != null) {
            throw new IllegalStateException("Transaction already active");
        }
    }
}
