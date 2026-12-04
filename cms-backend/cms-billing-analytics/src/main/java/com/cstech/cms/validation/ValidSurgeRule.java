package com.cstech.cms.validation;

import com.cstech.cms.validation.validator.SurgeRuleValidator;
import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.*;

@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = SurgeRuleValidator.class)
@Documented
public @interface ValidSurgeRule {

    String message() default "Invalid surge pricing rule";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}