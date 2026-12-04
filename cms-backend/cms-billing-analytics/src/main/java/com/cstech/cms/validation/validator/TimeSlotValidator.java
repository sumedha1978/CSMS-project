package com.cstech.cms.validation.validator;

import com.cstech.cms.request.PricingTimeSlotRequest;
import com.cstech.cms.validation.ValidTimeSlot;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class TimeSlotValidator
        implements ConstraintValidator<ValidTimeSlot, PricingTimeSlotRequest> {

    @Override
    public boolean isValid(PricingTimeSlotRequest request,
                           ConstraintValidatorContext context) {

        if (request == null) {
            return true;
        }

        boolean valid = true;

        context.disableDefaultConstraintViolation();

        /*
         * Reject equal start/end.
         * Cross-midnight is allowed.
         */

        if (request.getStartTime() != null
                && request.getEndTime() != null
                && request.getStartTime().equals(request.getEndTime())) {

            context.buildConstraintViolationWithTemplate(
                            "startTime and endTime cannot be the same")
                    .addPropertyNode("startTime")
                    .addConstraintViolation();

            valid = false;
        }

        /*
         * Priority
         */

        if (request.getPriority() != null
                && request.getPriority() < 0) {

            context.buildConstraintViolationWithTemplate(
                            "priority cannot be negative")
                    .addPropertyNode("priority")
                    .addConstraintViolation();

            valid = false;
        }

        return valid;
    }
}