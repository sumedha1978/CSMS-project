package com.cstech.cms.ocpp.auth;


public record AuthorizationResult(
        String status,
        Long userId
) {
    public static AuthorizationResult accepted(Long userId) {
        return new AuthorizationResult("Accepted", userId);
    }

    public static AuthorizationResult blocked() {
        return new AuthorizationResult("Blocked", null);
    }

    public static AuthorizationResult expired() {
        return new AuthorizationResult("Expired", null);
    }

    public static AuthorizationResult invalid() {
        return new AuthorizationResult("Invalid", null);
    }

    public static AuthorizationResult concurrentTx(Long userId) {
        return new AuthorizationResult("ConcurrentTx", userId);
    }
}

