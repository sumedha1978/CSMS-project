package com.cstech.cms.enums;

public enum CompanyStatus {

    ACTIVE,

    /**
     * Billing issue or temporary lock
     * Chargers can still send data
     * but management APIs blocked
     */
    SUSPENDED,

    /**
     * Fully disabled tenant
     */
    DEACTIVATED
}
