package com.cstech.cms.validation.validator;

import com.cstech.cms.request.PricingCampaignRequest;
import com.cstech.cms.validation.ValidCampaign;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import java.math.BigDecimal;

public class CampaignValidator implements ConstraintValidator<ValidCampaign, PricingCampaignRequest> {

    private static final BigDecimal MAX_PERCENT =
            BigDecimal.valueOf(100);

    @Override
    public boolean isValid(PricingCampaignRequest request, ConstraintValidatorContext context) {
        if (request == null) {
            return true;
        }

        boolean valid = true;
        context.disableDefaultConstraintViolation();

        // 1. startsAt and endsAt check
        if (request.getStartsAt() != null && request.getEndsAt() != null) {
            if (!request.getStartsAt().isBefore(request.getEndsAt())) {
                context.buildConstraintViolationWithTemplate("startsAt must be before endsAt")
                        .addPropertyNode("startsAt")
                        .addConstraintViolation();
                valid = false;
            }
        }

        // 2. Either percentDiscount OR flatDiscountPerKwh must be provided, but not both
        BigDecimal pct = request.getPercentDiscount();
        BigDecimal flat = request.getFlatDiscountPerKwh();

        if (pct == null && flat == null) {
            context.buildConstraintViolationWithTemplate("Either percentDiscount or flatDiscountPerKwh must be provided")
                    .addPropertyNode("percentDiscount")
                    .addConstraintViolation();
            valid = false;
        } else if (pct != null && flat != null) {
            context.buildConstraintViolationWithTemplate("Both percentDiscount and flatDiscountPerKwh cannot be provided together")
                    .addPropertyNode("percentDiscount")
                    .addConstraintViolation();
            valid = false;
        }

        // 3. Discount values check
        if (pct != null) {
            if (pct.compareTo(BigDecimal.ZERO) < 0) {
                context.buildConstraintViolationWithTemplate("percentDiscount cannot be negative")
                        .addPropertyNode("percentDiscount")
                        .addConstraintViolation();
                valid = false;
            }
            if (pct.compareTo(MAX_PERCENT) > 0) {
                context.buildConstraintViolationWithTemplate("percentDiscount cannot exceed 100%")
                        .addPropertyNode("percentDiscount")
                        .addConstraintViolation();
                valid = false;
            }
        }

        if (flat != null && flat.compareTo(BigDecimal.ZERO) < 0) {
            context.buildConstraintViolationWithTemplate("flatDiscountPerKwh cannot be negative")
                    .addPropertyNode("flatDiscountPerKwh")
                    .addConstraintViolation();
            valid = false;
        }

        return valid;
    }
}
