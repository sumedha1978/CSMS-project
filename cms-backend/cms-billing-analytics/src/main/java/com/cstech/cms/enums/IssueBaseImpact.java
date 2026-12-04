package com.cstech.cms.enums;

import lombok.Getter;

@Getter
public enum IssueBaseImpact {
    EMERGENCY_STOP("EmergencyStop", 25.0),
    POWER_FAILURE("PowerFailure", 22.0),
    HEARTBEAT_TIMEOUT("HeartbeatTimeout", 20.0),
    COMMUNICATION_LOST("CommunicationLost", 18.0),
    DISCONNECTED("Disconnected", 15.0),
    REBOOT_WITH_ACTIVE_TX("RebootWithActiveTx", 12.0),
    CONNECTOR_UNAVAILABLE("ConnectorUnavailable", 5.0),
    ENERGY_ROLLBACK("EnergyRollback", 8.0),
    ENERGY_SPIKE("EnergySpike", 5.0),
    OTHER("Other", 3.0);

    private final String key;
    private final double baseImpact;

    IssueBaseImpact(String key, double baseImpact) {
        this.key = key;
        this.baseImpact = baseImpact;
    }

    public static IssueBaseImpact fromErrorCode(String errorCode) {
        if (errorCode == null || errorCode.isBlank()) {
            return OTHER;
        }
        
        String upper = errorCode.trim().toUpperCase();
        
        // Exact / Case-insensitive match first
        for (IssueBaseImpact impact : values()) {
            if (impact.key.toUpperCase().equals(upper) || impact.name().equals(upper)) {
                return impact;
            }
        }
        
        // Substring / keyword match fallback
        if (upper.contains("EMERGENCY")) {
            return EMERGENCY_STOP;
        }
        if (upper.contains("POWER")) {
            return POWER_FAILURE;
        }
        if (upper.contains("HEARTBEAT")) {
            return HEARTBEAT_TIMEOUT;
        }
        if (upper.contains("COMMUNICATION")) {
            return COMMUNICATION_LOST;
        }
        if (upper.contains("DISCONNECT")) {
            return DISCONNECTED;
        }
        if (upper.contains("REBOOT")) {
            return REBOOT_WITH_ACTIVE_TX;
        }
        if (upper.contains("CONNECTOR") && (upper.contains("UNAVAILABLE") || upper.contains("FAULT"))) {
            return CONNECTOR_UNAVAILABLE;
        }
        if (upper.contains("ROLLBACK")) {
            return ENERGY_ROLLBACK;
        }
        if (upper.contains("SPIKE")) {
            return ENERGY_SPIKE;
        }
        
        return OTHER;
    }
}
