package com.cstech.cms.validation;


import java.time.LocalDateTime;

public interface EffectiveDateRange {

    LocalDateTime getEffectiveFrom();

    LocalDateTime getEffectiveTo();

}