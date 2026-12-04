package com.cstech.cms.exception;

public class CustomerNotFoundException extends RuntimeException {
    public CustomerNotFoundException(String email) {
        super("Customer with email " + email + " not found.");
    }
}