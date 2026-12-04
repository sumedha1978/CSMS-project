package com.cstech.cms.validation.validator;

import com.cstech.cms.enums.PricingScope;
import com.cstech.cms.request.PricingAssignmentRequest;
import com.cstech.cms.validation.ValidScopeAssignment;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class ScopeAssignmentValidator implements ConstraintValidator<ValidScopeAssignment, PricingAssignmentRequest> {

    @Override
    public boolean isValid(PricingAssignmentRequest request, ConstraintValidatorContext context) {
        if (request == null) {
            return true;
        }

        boolean valid = true;
        context.disableDefaultConstraintViolation();

        // 1. Scope and scopeId checks
        if (request.getScope() != null) {
            if (request.getScope() == PricingScope.GLOBAL && request.getScopeId() != null) {
                context.buildConstraintViolationWithTemplate("scopeId must be null for GLOBAL scope")
                        .addPropertyNode("scopeId")
                        .addConstraintViolation();
                valid = false;
            } else if ((request.getScope() == PricingScope.SITE || request.getScope() == PricingScope.LOCATION) 
                    && request.getScopeId() == null) {
                context.buildConstraintViolationWithTemplate("scopeId is mandatory for SITE and LOCATION scopes")
                        .addPropertyNode("scopeId")
                        .addConstraintViolation();
                valid = false;
            }
        }

        // 2. effectiveFrom and effectiveTo check
        if (request.getEffectiveFrom() != null && request.getEffectiveTo() != null) {
            if (!request.getEffectiveFrom().isBefore(request.getEffectiveTo())) {
                context.buildConstraintViolationWithTemplate("effectiveFrom must be before effectiveTo")
                        .addPropertyNode("effectiveFrom")
                        .addConstraintViolation();
                valid = false;
            }
        }

        // 3. priority check (cannot be negative)
        if (request.getPriority() != null && request.getPriority() < 0) {
            context.buildConstraintViolationWithTemplate("priority cannot be negative")
                    .addPropertyNode("priority")
                    .addConstraintViolation();
            valid = false;
        }

        return valid;
    }
}
