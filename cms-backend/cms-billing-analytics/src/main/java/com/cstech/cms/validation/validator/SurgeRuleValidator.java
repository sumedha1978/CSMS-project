package com.cstech.cms.validation.validator;

import com.cstech.cms.request.SurgePricingRuleRequest;
import com.cstech.cms.validation.ValidSurgeRule;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class SurgeRuleValidator
        implements ConstraintValidator<ValidSurgeRule, SurgePricingRuleRequest> {

    @Override
    public boolean isValid(SurgePricingRuleRequest request,
                           ConstraintValidatorContext context) {

        if (request == null) {
            return true;
        }

        boolean valid = true;

        context.disableDefaultConstraintViolation();

        /*
         * At least one threshold must be configured.
         */

        if (request.getMinUtilizationPercent() == null
                && request.getMinActiveSessions() == null) {

            context.buildConstraintViolationWithTemplate(
                            "Either minUtilizationPercent or minActiveSessions must be provided")
                    .addPropertyNode("minUtilizationPercent")
                    .addConstraintViolation();

            valid = false;
        }

        return valid;
    }
}