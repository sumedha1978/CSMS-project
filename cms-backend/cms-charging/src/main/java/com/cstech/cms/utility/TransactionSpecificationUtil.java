package com.cstech.cms.utility;

import com.cstech.cms.entity.ChargingTransaction;
import com.cstech.cms.request.TransactionFilterRequest;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public final class TransactionSpecificationUtil extends BaseSpecificationUtil {

    private TransactionSpecificationUtil() {}

    public static Specification<ChargingTransaction> build(TransactionFilterRequest req) {
        return (root, query, cb) -> {
            if (req == null) {
                return cb.conjunction();
            }

            List<Predicate> predicates = new ArrayList<>();

            // ✅ Exact filters
            addEqual(predicates, cb, root.get("chargerId"), req.getChargerId());
            addEqual(predicates, cb, root.get("siteId"), req.getSiteId());
            addEqual(predicates, cb, root.get("connectorId"), req.getConnectorId());
            addEqual(predicates, cb, root.get("transactionId"), req.getTransactionId());
            addEqual(predicates, cb, root.get("customerId"), req.getCustomerId());
            addEqual(predicates, cb, root.get("state"), req.getState());

            // ✅ Start time range
            addDateRange(predicates, cb, root.get("startTime"),
                    req.getStartTimeFrom(), req.getStartTimeTo());

            // ✅ End time range
            addDateRange(predicates, cb, root.get("endTime"),
                    req.getEndTimeFrom(), req.getEndTimeTo());

            // ✅ Energy range
            if (req.getMinEnergy() != null) {
                predicates.add(cb.greaterThanOrEqualTo(
                        root.get("energyConsumedKwh"), req.getMinEnergy()));
            }

            if (req.getMaxEnergy() != null) {
                predicates.add(cb.lessThanOrEqualTo(
                        root.get("energyConsumedKwh"), req.getMaxEnergy()));
            }

            // ✅ Keyword search (PRO)
            if (hasText(req.getKeyword())) {

                String contains = likePattern(req.getKeyword());
                List<Predicate> keywordPredicates = new ArrayList<>();

                keywordPredicates.add(cb.like(cb.lower(root.get("chargerId")), contains, '\\'));
                keywordPredicates.add(cb.like(cb.lower(root.get("customerName")), contains, '\\'));
                keywordPredicates.add(cb.like(cb.lower(root.get("stopReason")), contains, '\\'));
                keywordPredicates.add(cb.like(cb.lower(root.get("state").as(String.class)), contains, '\\'));

                Integer integerKeyword = tryParseInteger(req.getKeyword());
                if (integerKeyword != null) {
                    keywordPredicates.add(cb.equal(root.get("transactionId"), integerKeyword));
                    keywordPredicates.add(cb.equal(root.get("connectorId"), integerKeyword));
                }

                Long longKeyword = tryParseLong(req.getKeyword());
                if (longKeyword != null) {
                    keywordPredicates.add(cb.equal(root.get("customerId"), longKeyword));
                }

                predicates.add(cb.or(keywordPredicates.toArray(new Predicate[0])));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
