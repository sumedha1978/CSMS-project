package com.cstech.cms.utility;

import com.cstech.cms.entity.Charger;
import com.cstech.cms.request.ChargerFilterRequest;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public final class ChargerSpecificationUtil extends BaseSpecificationUtil {

    private ChargerSpecificationUtil() {}

    public static Specification<Charger> build(ChargerFilterRequest req) {
        return (root, query, cb) -> {
            if (req == null) {
                return cb.conjunction();
            }

            List<Predicate> predicates = new ArrayList<>();

            // ✅ Exact filters
            addEqual(predicates, cb, root.get("id"), req.getId());
            addEqual(predicates, cb, root.get("state"), req.getState());
            addEqual(predicates, cb, root.get("connectionStatus"), req.getConnectionStatus());
            addEqual(predicates, cb, root.get("enabled"), req.getEnabled());
            addEqual(predicates, cb, root.get("registered"), req.getRegistered());

            // ✅ LIKE filters (contains search)
            addLike(predicates, cb, root.get("vendor"), req.getVendor());
            addLike(predicates, cb, root.get("model"), req.getModel());

            // ✅ Date filtering
            addDateRange(predicates, cb, root.get("lastHeartbeat"),
                    req.getStartHeartbeat(), req.getEndHeartbeat());

            // ✅ Keyword search across common text, numeric, and enum fields
            if (hasText(req.getKeyword())) {
                String contains = likePattern(req.getKeyword());
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("id")), contains, '\\'),
                        cb.like(cb.lower(root.get("vendor")), contains, '\\'),
                        cb.like(cb.lower(root.get("model")), contains, '\\'),
                        cb.like(cb.lower(root.get("chargerPointSerialNumber")), contains, '\\'),
                        // Numeric fields (Capacity) - Use 'text' function for PostgreSQL compatibility
                        cb.like(cb.function("text", String.class, root.get("capacityKw")), contains, '\\'),
                        // Enum fields (State, ConnectionStatus)
                        cb.like(cb.lower(root.get("state").as(String.class)), contains, '\\'),
                        cb.like(cb.lower(root.get("connectionStatus").as(String.class)), contains, '\\')
                ));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
