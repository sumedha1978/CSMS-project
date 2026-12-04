package com.cstech.cms.validation.validator;

import com.cstech.cms.validation.EffectiveDateRange;
import com.cstech.cms.validation.ValidEffectiveDates;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class EffectiveDateValidator
        implements ConstraintValidator<ValidEffectiveDates, EffectiveDateRange> {

    @Override
    public boolean isValid(EffectiveDateRange request,
                           ConstraintValidatorContext context) {

        if (request == null) {
            return true;
        }

        if (request.getEffectiveFrom() == null ||
                request.getEffectiveTo() == null) {
            return true;
        }

        if (!request.getEffectiveFrom().isBefore(request.getEffectiveTo())) {

            context.disableDefaultConstraintViolation();

            context.buildConstraintViolationWithTemplate(
                            "effectiveFrom must be before effectiveTo")
                    .addPropertyNode("effectiveFrom")
                    .addConstraintViolation();

            return false;
        }

        return true;
    }
}