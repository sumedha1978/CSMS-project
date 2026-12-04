package com.cstech.cms.validation;

import com.cstech.cms.validation.validator.CampaignValidator;
import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import java.lang.annotation.*;

@Target({ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = CampaignValidator.class)
@Documented
public @interface ValidCampaign {
    String message() default "Invalid campaign configuration";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}
