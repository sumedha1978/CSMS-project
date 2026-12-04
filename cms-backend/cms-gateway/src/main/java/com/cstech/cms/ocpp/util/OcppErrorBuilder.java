package com.cstech.cms.ocpp.util;

import com.cstech.cms.ocpp.error.OcppErrorCode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;

import java.util.List;
import java.util.Map;

@Slf4j
public class OcppErrorBuilder {

    private static final ObjectMapper mapper = new ObjectMapper();

    public static String build(
            String uid,
            OcppErrorCode code,
            String description) {

        try {
            return mapper.writeValueAsString(
                    List.of(
                            4,
                            uid,
                            code.name(),
                            description != null ? description : "",
                            Map.of()
                    )
            );
        } catch (Exception e) {
            log.error("CRITICAL: Failed to build CallError JSON", e);
            return String.format("[4,\"%s\",\"InternalError\",\"Error building error response\",{}]", uid);
        }
    }
}
