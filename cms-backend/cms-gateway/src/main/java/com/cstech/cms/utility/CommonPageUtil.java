package com.cstech.cms.utility;

import com.cstech.cms.response.PageResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.function.Function;

public final class CommonPageUtil {

    private CommonPageUtil() {}

    /**
     * Builds a Pageable object with safety checks and defaults.
     */
    public static Pageable buildPageable(
            Integer page,
            Integer size,
            String sortBy,
            String sortDirection,
            String defaultSortBy
    ) {

        int safePage = (page == null || page < 0) ? 0 : page;
        int safeSize = (size == null || size <= 0) ? 10 : size;
        safeSize = Math.min(safeSize, 100);

        String finalSortBy = (sortBy == null || sortBy.isBlank())
                ? defaultSortBy
                : sortBy;

        String finalSortDirection = (sortDirection == null || sortDirection.isBlank())
                ? "DESC"
                : sortDirection;

        Sort sort = Sort.by(
                Sort.Direction.fromString(finalSortDirection),
                finalSortBy
        );

        return PageRequest.of(safePage, safeSize, sort);
    }

    /**
     * Builds a Pageable object with primary and secondary sort criteria.
     */
    public static Pageable buildPageable(
            Integer page,
            Integer size,
            String sortBy,
            String sortDirection,
            String defaultSortBy,
            String secondarySortBy,
            Sort.Direction secondaryDirection
    ) {

        Pageable pageable = buildPageable(page, size, sortBy, sortDirection, defaultSortBy);
        Sort stabilizedSort = pageable.getSort().and(Sort.by(secondaryDirection, secondarySortBy));

        return PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), stabilizedSort);
    }

    /**
     * Converts a Spring Data Page to a custom PageResponse DTO.
     */
    public static <T> PageResponse<T> toPageResponse(Page<T> page) {

        return PageResponse.<T>builder()
                .content(page.getContent())
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .hasNext(page.hasNext())
                .hasPrevious(page.hasPrevious())
                .build();
    }

    /**
     * Maps a Page of entities to a PageResponse of DTOs.
     */
    public static <S, T> PageResponse<T> toPageResponse(Page<S> page, Function<S, T> mapper) {
        Page<T> mappedPage = page.map(mapper);
        return toPageResponse(mappedPage);
    }
}
