package com.cstech.cms.validation;

import com.cstech.cms.validation.validator.TimeSlotValidator;
import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import java.lang.annotation.*;

@Target({ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = TimeSlotValidator.class)
@Documented
public @interface ValidTimeSlot {
    String message() default "Invalid time slot configuration";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}
