package com.cstech.cms.exception;

public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String alertNotFound) {
        super(alertNotFound);
    }
}
