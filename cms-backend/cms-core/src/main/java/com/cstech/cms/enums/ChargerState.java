package com.cstech.cms.enums;

public enum ChargerState {
    OFFLINE,           // WebSocket disconnected

    AVAILABLE,         // At least one connector available

    CHARGING,          // At least one connector actively charging

    PARTIALLY_FAULTED, // Some connectors faulted

    FAULTED,           // All connectors faulted

    UNAVAILABLE        // All connectors unavailable (maintenance)

}
