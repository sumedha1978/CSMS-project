package com.cstech.cms.ocpp.error;

public class OcppException extends RuntimeException {

    private final OcppErrorCode errorCode;

    public OcppException(OcppErrorCode errorCode, String message) {
        super(message);
        this.errorCode = errorCode;
    }

    public OcppErrorCode getErrorCode() {
        return errorCode;
    }
}
