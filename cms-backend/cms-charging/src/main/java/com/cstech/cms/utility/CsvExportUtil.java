package com.cstech.cms.utility;

import com.cstech.cms.exception.CustomException;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;
import java.util.function.Function;
import java.util.stream.Collectors;

@Slf4j
public class CsvExportUtil {

    private CsvExportUtil() {
        // Utility class
    }

    /**
     * Column definition for CSV export.
     * @param <T> The type of the object (usually a DTO) being exported.
     */
    public record CsvColumn<T>(String header, Function<T, Object> extractor) {}

    /**
     * Generic method to export a list of data. 
     * Best for smaller datasets already in memory.
     */
    public static <T> void export(
            HttpServletResponse response,
            String fileName,
            List<CsvColumn<T>> columns,
            List<T> data
    ) throws IOException {
        
        if (data == null || data.isEmpty()) {
            throw new CustomException(HttpStatus.NOT_FOUND, "No data available to export");
        }

        setupResponse(response, fileName);

        try (PrintWriter writer = response.getWriter()) {
            writer.write('\ufeff'); // BOM for Excel UTF-8 support

            // Headers
            writer.println(columns.stream()
                    .map(CsvColumn::header)
                    .map(CsvExportUtil::escapeCsv)
                    .collect(Collectors.joining(",")));

            // Rows
            for (T item : data) {
                writer.println(columns.stream()
                        .map(col -> col.extractor().apply(item))
                        .map(CsvExportUtil::escapeCsv)
                        .collect(Collectors.joining(",")));
            }
            writer.flush();
        }
    }

    /**
     * Advanced method to export filtered data directly from a repository.
     * Uses batching to handle millions of records without OOM.
     *
     * @param <E>        Entity type
     * @param <D>        DTO type
     * @param response   HttpServletResponse
     * @param fileName   Desired file name
     * @param columns    Column mapping definitions
     * @param repository The JpaSpecificationExecutor repository
     * @param spec       The filter Specification
     * @param sort       Sorting criteria
     * @param mapper     Function to convert Entity to DTO
     * @throws IOException If I/O fails
     */
    public static <E, D> void exportFiltered(
            HttpServletResponse response,
            String fileName,
            List<CsvColumn<D>> columns,
            JpaSpecificationExecutor<E> repository,
            Specification<E> spec,
            Sort sort,
            Function<E, D> mapper
    ) throws IOException {

        long totalCount = repository.count(spec);
        if (totalCount == 0) {
            log.warn("CSV Export: No data found for criteria in file {}", fileName);
            throw new CustomException(HttpStatus.NOT_FOUND, "No records found matching the search criteria");
        }

        setupResponse(response, fileName);

        try (PrintWriter writer = response.getWriter()) {
            writer.write('\ufeff');

            // Headers
            writer.println(columns.stream()
                    .map(CsvColumn::header)
                    .map(CsvExportUtil::escapeCsv)
                    .collect(Collectors.joining(",")));

            int pageNum = 0;
            int batchSize = 500;
            Page<E> page;
            long totalExported = 0;

            do {
                Pageable pageable = PageRequest.of(pageNum, batchSize, sort);
                page = repository.findAll(spec, pageable);
                
                for (E entity : page.getContent()) {
                    D dto = mapper.apply(entity);
                    writer.println(columns.stream()
                            .map(col -> col.extractor().apply(dto))
                            .map(CsvExportUtil::escapeCsv)
                            .collect(Collectors.joining(",")));
                }
                
                writer.flush(); // Memory safety: clear buffer to stream
                totalExported += page.getNumberOfElements();
                pageNum++;
            } while (page.hasNext());

            log.info("CSV Export completed. Total records: {}. File: {}", totalExported, fileName);
        }
    }

    /**
     * Configures the response headers for CSV download.
     */
    private static void setupResponse(HttpServletResponse response, String fileName) {
        response.setContentType("text/csv; charset=UTF-8");
        response.setCharacterEncoding("UTF-8");
        String finalName = fileName.endsWith(".csv") ? fileName : fileName + ".csv";
        response.setHeader(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + finalName + "\"");
        response.setHeader(HttpHeaders.PRAGMA, "no-cache");
        response.setHeader(HttpHeaders.CACHE_CONTROL, "no-cache");
    }

    /**
     * Escapes special characters for CSV format.
     * Handles nulls, commas, quotes, and newlines.
     * Also prevents CSV Injection by escaping leading special characters (+, -, =, @).
     */
    private static String escapeCsv(Object value) {
        if (value == null) {
            return "";
        }
        
        String data = value.toString();
        
        // Prevent CSV Injection (MS Excel specific security)
        if (data.startsWith("=") || data.startsWith("+") || data.startsWith("-") || data.startsWith("@")) {
            data = "'" + data;
        }

        if (data.contains(",") || data.contains("\"") || data.contains("\n") || data.contains("\r")) {
            data = data.replace("\"", "\"\"");
            return "\"" + data + "\"";
        }
        return data;
    }
}
