package com.cstech.cms.context;

import lombok.extern.slf4j.Slf4j;

@Slf4j
public class TenantContext {

    private static final ThreadLocal<Long> CURRENT_TENANT = new ThreadLocal<>();
    private static final ThreadLocal<Long> CURRENT_SITE = new ThreadLocal<>();
    private static final ThreadLocal<Long> CURRENT_USER = new ThreadLocal<>();

    public static void setCurrentTenant(Long tenantId) {
        log.debug("Setting current tenant to {}", tenantId);
        CURRENT_TENANT.set(tenantId);
    }

    public static Long getCurrentTenant() {
        return CURRENT_TENANT.get();
    }

    public static void setCurrentSite(Long siteId) {
        log.debug("Setting current site to {}", siteId);
        CURRENT_SITE.set(siteId);
    }

    public static Long getCurrentSite() {
        return CURRENT_SITE.get();
    }

    public static void setCurrentUser(Long userId) {
        log.debug("Setting current user to {}", userId);
        CURRENT_USER.set(userId);
    }

    public static Long getCurrentUser() {
        return CURRENT_USER.get();
    }

    public static void clear() {
        CURRENT_TENANT.remove();
        CURRENT_SITE.remove();
        CURRENT_USER.remove();
    }
}
