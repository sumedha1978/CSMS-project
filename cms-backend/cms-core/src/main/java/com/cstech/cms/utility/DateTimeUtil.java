package com.cstech.cms.utility;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;

public final class DateTimeUtil {

    private DateTimeUtil() {
    }

    public static LocalDateTime parseOcppTimestampAsUtc(String timestamp) {
        return LocalDateTime.ofInstant(
                OffsetDateTime.parse(timestamp).toInstant(),
                ZoneOffset.UTC
        );
    }

    public static LocalDateTime nowUtc() {
        return LocalDateTime.ofInstant(Instant.now(), ZoneOffset.UTC);
    }
}
