package com.cstech.cms.utility;

import com.cstech.cms.entity.Alert;
import com.cstech.cms.request.AlertFilterRequest;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public final class AlertSpecificationUtil extends BaseSpecificationUtil {

    private AlertSpecificationUtil() {}

    public static Specification<Alert> build(AlertFilterRequest req) {
        return (root, query, cb) -> {
            if (req == null) {
                return cb.conjunction();
            }

            List<Predicate> predicates = new ArrayList<>();

            // Exact filters
            addEqual(predicates, cb, root.get("id"), req.getId());
            addEqual(predicates, cb, root.get("chargerId"), req.getChargerId());
            addEqual(predicates, cb, root.get("connectorId"), req.getConnectorId());
            addEqual(predicates, cb, root.get("transactionId"), req.getTransactionId());
            addIn(predicates, cb, root.get("type"), req.getTypes());
            addEqual(predicates, cb, root.get("severity"), req.getSeverity());
            addEqual(predicates, cb, root.get("resolved"), req.getResolved());

            // Date filter (createdAt)
            addDateRange(predicates, cb, root.get("createdAt"),
                    req.getStartDate(), req.getEndDate());

            // Date filter (resolvedAt)
            addDateRange(predicates, cb, root.get("resolvedAt"),
                    req.getStartResolvedAt(), req.getEndResolvedAt());

            addLike(predicates, cb, root.get("resolvedReason"), req.getResolvedReason());

            // Keyword search (message + errorCode + resolvedReason + chargerId)
            if (hasText(req.getKeyword())) {
                String contains = likePattern(req.getKeyword());
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("message")), contains, '\\'),
                        cb.like(cb.lower(root.get("errorCode")), contains, '\\'),
                        cb.like(cb.lower(root.get("resolvedReason")), contains, '\\'),
                        cb.like(cb.lower(root.get("chargerId")), contains, '\\'),
                        cb.like(cb.lower(root.get("type").as(String.class)), contains, '\\'),
                        cb.like(cb.lower(root.get("severity").as(String.class)), contains, '\\')
                ));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
