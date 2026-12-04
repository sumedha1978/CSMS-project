package com.cstech.cms.validation;

import com.cstech.cms.validation.validator.ScopeAssignmentValidator;
import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import java.lang.annotation.*;

@Target({ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = ScopeAssignmentValidator.class)
@Documented
public @interface ValidScopeAssignment {
    String message() default "Invalid scope assignment configuration";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}
