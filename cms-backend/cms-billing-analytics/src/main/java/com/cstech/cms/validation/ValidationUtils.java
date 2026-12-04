package com.cstech.cms.validation;

import jakarta.validation.ConstraintValidatorContext;

public final class ValidationUtils {

    private ValidationUtils(){}

    public static void addViolation(
            ConstraintValidatorContext context,
            String field,
            String message){

        context.buildConstraintViolationWithTemplate(message)
                .addPropertyNode(field)
                .addConstraintViolation();

    }

}