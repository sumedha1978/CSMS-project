package com.cstech.cms.ocpp.util;

import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.List;

public class OcppMessageBuilder {

    private static final ObjectMapper mapper = new ObjectMapper();

    public static String buildCall(String uid, String action, Object payload) {
        try {
            return mapper.writeValueAsString(
                    List.of(2, uid, action, payload)
            );
        } catch (Exception e) {
            throw new IllegalStateException("Failed to build OCPP CALL message");
        }
    }
}
