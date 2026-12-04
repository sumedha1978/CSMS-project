package com.cstech.cms.utility;

import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.Path;
import jakarta.persistence.criteria.Predicate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Base utility providing common predicate building logic for JPA Specifications.
 */
public abstract class BaseSpecificationUtil {

    protected static <T> void addEqual(List<Predicate> predicates,
                                     CriteriaBuilder cb,
                                     Path<T> path,
                                     T value) {
        if (value != null) {
            predicates.add(cb.equal(path, value));
        }
    }

    protected static <T> void addIn(List<Predicate> predicates,
                                  CriteriaBuilder cb,
                                  Path<T> path,
                                  List<T> values) {
        if (values != null && !values.isEmpty()) {
            predicates.add(path.in(values));
        }
    }

    protected static void addLike(List<Predicate> predicates,
                                CriteriaBuilder cb,
                                Path<String> path,
                                String value) {
        if (hasText(value)) {
            predicates.add(cb.like(cb.lower(path), likePattern(value), '\\'));
        }
    }

    protected static void addDateRange(List<Predicate> predicates,
                                     CriteriaBuilder cb,
                                     Path<LocalDateTime> path,
                                     LocalDateTime start,
                                     LocalDateTime end) {
        if (start != null && end != null) {
            predicates.add(cb.between(path, start, end));
        } else if (start != null) {
            predicates.add(cb.greaterThanOrEqualTo(path, start));
        } else if (end != null) {
            predicates.add(cb.lessThanOrEqualTo(path, end));
        }
    }

    protected static boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }

    protected static String likePattern(String value) {
        return "%" + escapeLike(value.trim().toLowerCase()) + "%";
    }

    protected static String escapeLike(String value) {
        return value
                 .replace("\\", "\\\\")
                 .replace("%", "\\%")
                 .replace("_", "\\_");
    }

    protected static Integer tryParseInteger(String value) {
        try {
            return Integer.valueOf(value.trim());
        } catch (NumberFormatException ex) {
            return null;
        }
    }

    protected static Long tryParseLong(String value) {
        try {
            return Long.valueOf(value.trim());
        } catch (NumberFormatException ex) {
            return null;
        }
    }
}
