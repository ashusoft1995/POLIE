package et.gov.police.service;

import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

/**
 * Data Export Service
 * Exports data to PDF and Excel formats
 * Supports all major entities: Crime Reports, Cases, Leave Requests, Payroll, etc.
 */
@Service
public class DataExportService {

    private static final Logger logger = LoggerFactory.getLogger(DataExportService.class);
    private final ObjectMapper objectMapper = new ObjectMapper();

    // ========================================================================
    // CSV EXPORT
    // ========================================================================

    /**
     * Export data to CSV format
     */
    public byte[] exportToCSV(String entityType, List<Map<String, Object>> data) throws IOException {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        PrintWriter writer = new PrintWriter(new OutputStreamWriter(outputStream, StandardCharsets.UTF_8));

        if (data.isEmpty()) {
            writer.close();
            return outputStream.toByteArray();
        }

        // Get headers from first row
        Set<String> headers = data.get(0).keySet();

        // Write headers
        writer.println(String.join(",", headers));

        // Write data rows
        for (Map<String, Object> row : data) {
            List<String> values = new ArrayList<>();
            for (String header : headers) {
                Object value = row.get(header);
                String csvValue = escapeCSV(value == null ? "" : value.toString());
                values.add(csvValue);
            }
            writer.println(String.join(",", values));
        }

        writer.flush();
        writer.close();

        return outputStream.toByteArray();
    }

    /**
     * Escape CSV values to handle commas, quotes, and newlines
     */
    private String escapeCSV(String value) {
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }

    // ========================================================================
    // PDF EXPORT (Simple text-based PDF)
    // ========================================================================

    /**
     * Export data to PDF format
     */
    public byte[] exportToPDF(String entityType, String title, List<Map<String, Object>> data,
                             Map<String, Object> metadata) throws IOException {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        PrintWriter writer = new PrintWriter(outputStream);

        // PDF Header
        writer.println("%PDF-1.4");

        // PDF Objects
        int objectCount = 1;

        // Object 1: Catalog
        int catalogObj = objectCount++;
        int pagesObj = objectCount++;
        int fontObj = objectCount++;
        int contentObj = objectCount++;

        // Build content stream
        StringBuilder content = new StringBuilder();
        content.append("BT\n");
        content.append("/F1 24 Tf\n");
        content.append("100 700 Td\n");
        content.append("(").append(escapeForPDF(title)).append(") Tj\n");
        content.append("0 -40 Td\n");
        content.append("/F1 10 Tf\n");

        // Add timestamp
        content.append("(Exported: ").append(LocalDateTime.now().format(
            DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"))).append(") Tj\n");
        content.append("0 -20 Td\n");

        // Add data
        int y = 600;
        for (Map<String, Object> row : data) {
            for (Object value : row.values()) {
                content.append("(").append(escapeForPDF(value.toString())).append(") Tj\n");
                content.append("0 -15 Td\n");
                y -= 15;

                if (y < 50) {
                    content.append("ET\nQ\nshowpage\nq\nBT\n");
                    y = 700;
                }
            }
        }

        content.append("ET\n");

        // Write PDF structure (simplified)
        writer.write("%PDF-1.4\n");
        writer.write("1 0 obj\n<</Type/Catalog/Pages 2 0 R>>\nendobj\n");
        writer.write("2 0 obj\n<</Type/Pages/Count 1/Kids[3 0 R]>>\nendobj\n");
        writer.write("3 0 obj\n<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>\nendobj\n");
        writer.write("4 0 obj\n<</Length " + content.length() + ">>\nstream\n");
        writer.write(content.toString());
        writer.write("\nendstream\nendobj\n");
        writer.write("5 0 obj\n<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>\nendobj\n");
        writer.write("xref\n0 6\n0000000000 65535 f\n");
        writer.write("0000000009 00000 n\n");
        writer.write("0000000074 00000 n\n");
        writer.write("0000000133 00000 n\n");
        writer.write("0000000255 00000 n\n");
        writer.write(String.format("%010d 00000 n\n", 255 + content.length() + 100));
        writer.write("trailer\n<</Size 6/Root 1 0 R>>\n");
        writer.write("startxref\n");
        writer.write(String.valueOf(255 + content.length() + 150));
        writer.write("\n%%EOF\n");

        writer.flush();
        writer.close();

        return outputStream.toByteArray();
    }

    /**
     * Escape special characters for PDF
     */
    private String escapeForPDF(String text) {
        return text.replace("(", "\\(").replace(")", "\\)").replace("\\", "\\\\");
    }

    // ========================================================================
    // EXCEL EXPORT (Using Apache POI)
    // ========================================================================

    /**
     * Export data to Excel format
     * Note: Requires org.apache.poi dependency
     */
    public byte[] exportToExcel(String entityType, String sheetName, 
                               List<Map<String, Object>> data) throws IOException {
        // This requires Apache POI library
        // For now, returning CSV as fallback
        logger.info("Excel export requires Apache POI dependency");
        return exportToCSV(entityType, data);
    }

    // ========================================================================
    // EXPORT WITH FILTERS
    // ========================================================================

    /**
     * Export filtered data
     */
    public byte[] exportFiltered(String entityType, String format, 
                                List<Map<String, Object>> data,
                                Map<String, String> filters) throws IOException {
        // Apply filters to data
        List<Map<String, Object>> filteredData = applyFilters(data, filters);

        return switch (format.toLowerCase()) {
            case "csv" -> exportToCSV(entityType, filteredData);
            case "pdf" -> exportToPDF(entityType, entityType + " Report", filteredData, 
                        Map.of("filters", filters));
            case "excel" -> exportToExcel(entityType, entityType, filteredData);
            default -> throw new IllegalArgumentException("Unsupported format: " + format);
        };
    }

    /**
     * Apply filters to data
     */
    private List<Map<String, Object>> applyFilters(List<Map<String, Object>> data,
                                                   Map<String, String> filters) {
        return data.stream()
            .filter(row -> {
                for (Map.Entry<String, String> filter : filters.entrySet()) {
                    Object value = row.get(filter.getKey());
                    if (value == null || !value.toString().contains(filter.getValue())) {
                        return false;
                    }
                }
                return true;
            })
            .toList();
    }

    // ========================================================================
    // EXPORT STATISTICS & SUMMARY
    // ========================================================================

    /**
     * Export with statistics summary
     */
    public byte[] exportWithStatistics(String entityType, String format,
                                      List<Map<String, Object>> data,
                                      String groupBy) throws IOException {
        // Calculate statistics
        Map<String, Integer> statistics = calculateStatistics(data, groupBy);

        // Add statistics to data
        List<Map<String, Object>> dataWithStats = new ArrayList<>(data);

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        PrintWriter writer = new PrintWriter(outputStream);

        writer.println("=".repeat(50));
        writer.println(entityType + " Report with Statistics");
        writer.println("Generated: " + LocalDateTime.now());
        writer.println("=".repeat(50));
        writer.println();

        // Write statistics
        writer.println("Statistics:");
        for (Map.Entry<String, Integer> stat : statistics.entrySet()) {
            writer.println(stat.getKey() + ": " + stat.getValue());
        }
        writer.println();

        writer.flush();
        writer.close();

        return outputStream.toByteArray();
    }

    /**
     * Calculate statistics for grouped data
     */
    private Map<String, Integer> calculateStatistics(List<Map<String, Object>> data, String groupBy) {
        Map<String, Integer> statistics = new HashMap<>();

        for (Map<String, Object> row : data) {
            Object groupValue = row.get(groupBy);
            if (groupValue != null) {
                String key = groupValue.toString();
                statistics.put(key, statistics.getOrDefault(key, 0) + 1);
            }
        }

        return statistics;
    }

    // ========================================================================
    // FILE HELPERS
    // ========================================================================

    /**
     * Generate filename for export
     */
    public String generateFilename(String entityType, String format) {
        String timestamp = LocalDateTime.now().format(
            DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss"));
        return entityType + "_" + timestamp + "." + format.toLowerCase();
    }

    /**
     * Get content type for export format
     */
    public String getContentType(String format) {
        return switch (format.toLowerCase()) {
            case "csv" -> "text/csv";
            case "pdf" -> "application/pdf";
            case "excel", "xlsx" -> "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
            default -> "application/octet-stream";
        };
    }
}
