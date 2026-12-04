package com.cstech.cms.utility;



import com.cstech.cms.entity.Site;

import com.cstech.cms.request.SiteFilterRequest;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public class SiteSpecification extends BaseSpecificationUtil {

    private SiteSpecification() {}

    public static Specification<Site> search(
            Long companyId,
            SiteFilterRequest request,
            boolean isSuperAdmin
    ) {

        return (root, query, cb) -> {

            List<Predicate> predicates = new ArrayList<>();

            if (companyId != null) {
                addEqual(
                        predicates,
                        cb,
                        root.get("companyId"),
                        companyId
                );
            }


            predicates.add(
                    cb.isFalse(root.get("isDeleted"))
            );


            addLike(
                    predicates,
                    cb,
                    root.get("siteName"),
                    request.getSiteName()
            );


            addLike(
                    predicates,
                    cb,
                    root.get("siteCode"),
                    request.getSiteCode()
            );


            addEqual(
                    predicates,
                    cb,
                    root.get("siteType"),
                    request.getSiteType()
            );


            addEqual(
                    predicates,
                    cb,
                    root.get("operatorType"),
                    request.getOperatorType()
            );


            addLike(
                    predicates,
                    cb,
                    root.get("address").get("city"),
                    request.getCity()
            );

            addLike(
                    predicates,
                    cb,
                    root.get("address").get("state"),
                    request.getState()
            );

            addLike(
                    predicates,
                    cb,
                    root.get("address").get("country"),
                    request.getCountry()
            );

            addEqual(
                    predicates,
                    cb,
                    root.get("status"),
                    request.getStatus()
            );

            return cb.and(
                    predicates.toArray(new Predicate[0])
            );
        };
    }
}