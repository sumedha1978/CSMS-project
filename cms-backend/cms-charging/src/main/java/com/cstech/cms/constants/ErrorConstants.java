package com.cstech.cms.constants;

public class ErrorConstants {
    public static final String HEARTBEAT_TIMEOUT = "HeartbeatTimeout";
    public static final String CHARGER_OFFLINE = "Charger offline due to heartbeat timeout";
    public static final CharSequence TAMPER = "tamper";
    public static final String METER_TAMPERED = "MeterTampered";
    public static final String METER_TEMPERED_MESSAGE = "Potential meter tampering detected: ";
    public static final String FAULT_DURING_CHARGING = "FaultDuringCharging";
    public static final String FAULT_DURING_CHARGING_MESSAGE = "Transaction auto-stopped due to connector fault";
    public static final String UNKNOWN_ERROR = "UnknownError";
    public static final String CONNECTOR_FAULT_MESSAGE = "Connector faulted" ;
    public static final String CONNECTOR_FAULT_CLEAR_MESSAGE = "Connector fault cleared";
    public static final String NEGATIVE_ENERGY = "NegativeEnergy";
    public static final String NEGATIVE_ENERGY_RECIEVED_MESSAGE = "Negative energy value received: ";
    public static final String ENERGY_ROLLBACK = "EnergyRollback";
    public static final String VOLTAGE_SPIKE = "VoltageSpike";
    public static final String CURRENT_DROP = "CurrentDrop";
    public static final String REBOOT_WITH_ACTIVE_TX = "RebootWithActiveTx";
    public static final String REBOOT_WITH_ACTIVE_TX_MESSAGE = "Charger rebooted with active transaction(s)";
    public static final String METER_AFTER_STOP = "MeterAfterStop";
    public static final String METER_AFTER_STOP_MESSAGE = "MeterValues received after StopTransaction";
    public static final String WRONG_CONNECTOR = "WrongConnector";
    public static final String WRONG_CONNECTOR_MESSAGE = "MeterValues sent from wrong connector";
    public static final String CHARGER_DISCONNECTED = "Disconnected";
    public static final String CHARGER_DISCONNECTED_MESSAGE = "Charger WebSocket disconnected";
    public static final String FUTURE_TIMESTAMP = "Timestamp is in the future: ";
    public static final String BOOT_NOTIFICATION_REQUIRED = "BootNotificationRequired";
    public static final String BOOT_NOTIFICATION_REQUIRED_MESSAGE = "The charger must send a BootNotification before any other message.";
    public static final String CONNECTOR_UNAVAILABLE = "ConnectorUnavailable";
    public static final String ENERGY_SPIKE = "EnergySpike";
    public static final String ENERGY_SPIKE_MESSAGE = "Energy spike detected: ";

    // Reservation Errors
    public static final String RESERVATION_CONFLICT = "ReservationConflict";
    public static final String RESERVATION_NOT_FOUND = "ReservationNotFound";
    public static final String RESERVATION_EXPIRED = "ReservationExpired";
    public static final String UNAUTHORIZED_RESERVATION_USE = "UnauthorizedReservationUse";
    public static final String RESERVATION_REJECTED = "ReservationRejected";
    public static final String CHARGER_NOT_FOUND = "ChargerNotFound";
}
