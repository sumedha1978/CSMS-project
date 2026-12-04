package com.cstech.cms.utility;

import com.cstech.cms.entity.BillingRecord;
import com.cstech.cms.enums.BillingStatus;
import com.cstech.cms.request.BillingFilterRequest;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public class BillingSpecificationUtil extends BaseSpecificationUtil {

    public static Specification<BillingRecord> build(BillingFilterRequest req) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            addEqual(predicates, cb, root.get("customerId"), req.getCustomerId());
            addEqual(predicates, cb, root.get("transactionId"), req.getTransactionId());
            addEqual(predicates, cb, root.get("status"), req.getStatus());

            addDateRange(predicates, cb, root.get("billedAt"), req.getStartDate(), req.getEndDate());

            if (req.getMinAmount() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("totalAmount"), req.getMinAmount()));
            }
            if (req.getMaxAmount() != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("totalAmount"), req.getMaxAmount()));
            }

            // Keyword search across transaction ID, customer ID, status, currency and customer name
            if (hasText(req.getKeyword())) {
                String keyword = req.getKeyword().trim();
                String contains = likePattern(keyword);
                List<Predicate> keywordPredicates = new ArrayList<>();

                keywordPredicates.add(cb.like(cb.lower(root.get("currency")), contains, '\\'));

                // Customer Name search
                var customerJoin = root.join("customer", jakarta.persistence.criteria.JoinType.LEFT);
                keywordPredicates.add(cb.like(cb.lower(customerJoin.get("firstName")), contains, '\\'));
                keywordPredicates.add(cb.like(cb.lower(customerJoin.get("lastName")), contains, '\\'));

                try {
                    BillingStatus statusEnum = BillingStatus.valueOf(keyword.toUpperCase());
                    keywordPredicates.add(cb.equal(root.get("status"), statusEnum));
                } catch (IllegalArgumentException e) {
                    // Not a valid enum constant, ignore
                }

                Integer intVal = tryParseInteger(keyword);
                if (intVal != null) {
                    keywordPredicates.add(cb.equal(root.get("transactionId"), intVal));
                }

                Long longVal = tryParseLong(keyword);
                if (longVal != null) {
                    keywordPredicates.add(cb.equal(root.get("customerId"), longVal));
                    keywordPredicates.add(cb.equal(root.get("id"), longVal));
                }

                if (!keywordPredicates.isEmpty()) {
                    predicates.add(cb.or(keywordPredicates.toArray(new Predicate[0])));
                } else {
                    // If no matches found for keyword as number or enum or currency, return nothing
                    predicates.add(cb.disjunction());
                }
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
