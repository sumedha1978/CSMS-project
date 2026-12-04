package com.cstech.cms.utility;

import com.cstech.cms.context.TenantContext;
import com.cstech.cms.exception.CustomException;
import jakarta.persistence.metamodel.Attribute;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;

/**
 * Utility class for multi-tenant security operations.
 * Provides helper methods to check for SuperAdmin role and enforce tenant isolation.
 */
public class TenantSecurityUtil {

    private TenantSecurityUtil() {
        // Private constructor to prevent instantiation
    }

    /**
     * Checks if the current user has the Super Admin role.
     * @return true if the user is a Super Admin.
     */
    public static boolean isSuperAdmin() {
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication != null
                && authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_SUPER_ADMIN".equals(authority.getAuthority()));
    }

    /**
     * Checks if the current user is a global Super Admin.
     * @return true if the user is a Super Admin.
     */
    public static boolean isGlobalSuperAdmin() {
        return isSuperAdmin();
    }

    /**
     * Retrieves the current tenant ID from the context or throws a Forbidden exception if missing.
     * @return the current companyId.
     * @throws CustomException if tenant context is missing.
     */
    public static Long currentCompanyIdOrFail() {
        Long companyId = TenantContext.getCurrentTenant();
        if (companyId == null) {
            // Super admins might not have a tenant context, but if they are calling this, they might need one
            if (isSuperAdmin()) {
                return null;
            }
            throw new CustomException(HttpStatus.FORBIDDEN, "Tenant context is required");
        }
        return companyId;
    }

    /**
     * Wraps a base specification with tenant-scoping if the user is not a global Super Admin.
     * @param baseSpec the original query specification.
     * @param <T> the entity type.
     * @return a tenant-scoped specification.
     */
    public static <T> Specification<T> tenantScopedSpec(Specification<T> baseSpec) {
        Long siteId = TenantContext.getCurrentSite();

        if (isSuperAdmin()) {
            if (siteId == null) {
                return baseSpec;
            }
            Specification<T> siteSpec = (root, query, cb) -> hasAttribute(root, "siteId")
                    ? cb.equal(root.get("siteId"), siteId)
                    : cb.conjunction();
            return baseSpec == null ? siteSpec : baseSpec.and(siteSpec);
        }

        Long companyId = currentCompanyIdOrFail();
        Specification<T> tenantSpec = (root, query, cb) -> {
            if (siteId == null || !hasAttribute(root, "siteId")) {
                return cb.equal(root.get("companyId"), companyId);
            }
            return cb.and(
                    cb.equal(root.get("companyId"), companyId),
                    cb.equal(root.get("siteId"), siteId)
            );
        };
        return baseSpec == null ? tenantSpec : baseSpec.and(tenantSpec);
    }

    private static boolean hasAttribute(jakarta.persistence.criteria.Root<?> root, String attributeName) {
        for (Attribute<?, ?> attribute : root.getModel().getAttributes()) {
            if (attributeName.equals(attribute.getName())) {
                return true;
            }
        }
        return false;
    }
}
