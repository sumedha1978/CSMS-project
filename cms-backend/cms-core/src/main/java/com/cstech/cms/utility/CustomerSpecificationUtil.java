package com.cstech.cms.utility;

import com.cstech.cms.entity.Customer;
import com.cstech.cms.request.CustomerFilterRequest;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public final class CustomerSpecificationUtil extends BaseSpecificationUtil {

    private CustomerSpecificationUtil() {}

    public static Specification<Customer> build(CustomerFilterRequest req) {
        return (root, query, cb) -> {
            if (req == null) {
                return cb.conjunction();
            }

            List<Predicate> predicates = new ArrayList<>();

            // ✅ Exact filters
            addEqual(predicates, cb, root.get("id"), req.getId());
            addEqual(predicates, cb, root.get("email"), req.getEmail());
            addEqual(predicates, cb, root.get("phoneNumber"), req.getPhoneNumber());
            addEqual(predicates, cb, root.get("status"),
                    req.getStatus() != null ? req.getStatus() : com.cstech.cms.enums.CustomerStatus.ACTIVE);

            addLike(predicates, cb, root.get("firstName"), req.getFirstName());
            addLike(predicates, cb, root.get("lastName"), req.getLastName());
            addLike(predicates, cb, root.get("address"), req.getAddress());
            addLike(predicates, cb, root.get("postalCode"), req.getPostalCode());

            // ✅ Location filters
            addLike(predicates, cb, root.get("city"), req.getCity());
            addLike(predicates, cb, root.get("state"), req.getState());
            addLike(predicates, cb, root.get("country"), req.getCountry());

            // ✅ Date filter
            addDateRange(predicates, cb, root.get("registrationDate"),
                    req.getStartDate(), req.getEndDate());

            // ✅ Keyword search (PRO)
            if (hasText(req.getKeyword())) {
                String contains = likePattern(req.getKeyword());
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("firstName")), contains, '\\'),
                        cb.like(cb.lower(root.get("lastName")), contains, '\\'),
                        cb.like(cb.lower(root.get("email")), contains, '\\'),
                        cb.like(cb.lower(root.get("phoneNumber")), contains, '\\'),
                        cb.like(cb.lower(root.get("address")), contains, '\\'),
                        cb.like(cb.lower(root.get("postalCode")), contains, '\\'),
                        cb.like(cb.lower(root.get("city")), contains, '\\'),
                        cb.like(cb.lower(root.get("state")), contains, '\\'),
                        cb.like(cb.lower(root.get("country")), contains, '\\')
                ));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
