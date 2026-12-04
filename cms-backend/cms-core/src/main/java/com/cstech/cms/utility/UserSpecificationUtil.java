package com.cstech.cms.utility;

import com.cstech.cms.entity.User;
import com.cstech.cms.request.UserFilterRequest;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public final class UserSpecificationUtil extends BaseSpecificationUtil {

    private UserSpecificationUtil() {}

    private static final String NAME = "name";
    private static final String EMAIL = "email";
    private static final String PHONE = "phoneNumber";

    public static Specification<User> build(UserFilterRequest req) {
        return (root, query, cb) -> {

            if (req == null) {
                return cb.conjunction();
            }

            List<Predicate> predicates = new ArrayList<>();

            addEqual(predicates, cb, root.get("id"), req.getId());
            addEqual(predicates, cb, root.get(EMAIL), req.getEmail());
            addEqual(predicates, cb, root.get(PHONE), req.getPhoneNumber());
            addEqual(predicates, cb, root.get("role"), req.getRole());
            addEqual(predicates, cb, root.get("userStatus"), req.getUserStatus());

            if (hasText(req.getKeyword())) {
                String contains = likePattern(req.getKeyword());

                predicates.add(cb.or(
                        cb.like(cb.lower(root.get(NAME)), contains, '\\'),
                        cb.like(cb.lower(root.get(EMAIL)), contains, '\\'),
                        cb.like(cb.lower(root.get(PHONE)), contains, '\\')
                ));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
