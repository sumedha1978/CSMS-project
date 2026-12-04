package com.cstech.cms.utility;

import com.cstech.cms.entity.Vehicle;
import com.cstech.cms.dto.vehicle.VehicleSearchRequest;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public final class VehicleSpecificationUtil extends BaseSpecificationUtil {

    private VehicleSpecificationUtil() {}

    public static Specification<Vehicle> build(VehicleSearchRequest req) {
        return (root, query, cb) -> {
            if (req == null) {
                return cb.conjunction();
            }

            List<Predicate> predicates = new ArrayList<>();

            // ✅ Exact filters
            addEqual(predicates, cb, root.get("market"), req.getMarket());
            addEqual(predicates, cb, root.get("vehicleType"), req.getVehicleType());
            addEqual(predicates, cb, root.get("segment"), req.getSegment());
            addEqual(predicates, cb, root.get("acConnector"), req.getAcConnector());
            addEqual(predicates, cb, root.get("dcConnector"), req.getDcConnector());

            // ✅ LIKE filters
            addLike(predicates, cb, root.get("brand"), req.getBrand());
            addLike(predicates, cb, root.get("model"), req.getModel());

            // ✅ Keyword search across brand and model
            if (hasText(req.getKeyword())) {
                String contains = likePattern(req.getKeyword());
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("brand")), contains, '\\'),
                        cb.like(cb.lower(root.get("model")), contains, '\\'),
                        cb.like(cb.lower(root.get("segment")), contains, '\\')
                ));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
