package com.cstech.cms.ocpp.command;

public enum OcppCommandType {

    REMOTE_START_TRANSACTION("RemoteStartTransaction"),
    REMOTE_STOP_TRANSACTION("RemoteStopTransaction"),
    CHANGE_AVAILABILITY("ChangeAvailability"),
    RESET("Reset"),
    RESERVE_NOW("ReserveNow"),
    CANCEL_RESERVATION("CancelReservation"),

    SET_CHARGING_PROFILE("SetChargingProfile"),
    CLEAR_CHARGING_PROFILE("ClearChargingProfile");

    private final String action;

    OcppCommandType(String action) {
        this.action = action;
    }

    public String action() {
        return action;
    }
}

