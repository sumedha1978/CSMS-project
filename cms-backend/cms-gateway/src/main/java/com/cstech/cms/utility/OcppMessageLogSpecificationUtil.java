package com.cstech.cms.utility;

import com.cstech.cms.entity.OcppMessageLog;
import com.cstech.cms.request.OcppMessageLogFilterRequest;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public class OcppMessageLogSpecificationUtil extends BaseSpecificationUtil {

    public static Specification<OcppMessageLog> build(OcppMessageLogFilterRequest req) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            addEqual(predicates, cb, root.get("chargerId"), req.getChargerId());
            addEqual(predicates, cb, root.get("connectorId"), req.getConnectorId());
            addEqual(predicates, cb, root.get("transactionId"), req.getTransactionId());
            addIn(predicates, cb, root.get("messageType"), req.getMessageType());
            addEqual(predicates, cb, root.get("direction"), req.getDirection());

            addDateRange(predicates, cb, root.get("createdAt"), req.getStartDate(), req.getEndDate());

            // Keyword search across charger ID, message type, and direction
            if (hasText(req.getKeyword())) {
                String contains = likePattern(req.getKeyword());
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("chargerId")), contains, '\\'),
                        cb.like(cb.lower(root.get("messageType")), contains, '\\'),
                        cb.like(cb.lower(root.get("direction")), contains, '\\')
                ));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
