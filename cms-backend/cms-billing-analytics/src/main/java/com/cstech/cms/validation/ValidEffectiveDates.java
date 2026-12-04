package com.cstech.cms.validation;



import com.cstech.cms.validation.validator.EffectiveDateValidator;
import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.*;


@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = EffectiveDateValidator.class)
@Documented
public @interface ValidEffectiveDates {

    String message() default "Invalid effective date range";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}