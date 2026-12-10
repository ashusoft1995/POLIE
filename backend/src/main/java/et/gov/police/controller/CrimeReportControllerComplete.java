package et.gov.police.controller;

import et.gov.police.dto.CrimeReportRequest;
import et.gov.police.model.CrimeReport;
import et.gov.police.service.CrimeReportService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Optional;

/**
 * REST Controller for Crime Report endpoints
 * Complete implementation with all CRUD operations
 */
@Slf4j
@RestController
@RequestMapping("/api/crime-reports")
@CrossOrigin(origins = {"http://localhost:3000", "https://hcops.vercel.app"}, allowCredentials = "true")
public class CrimeReportControllerComplete {

    @Autowired
    private CrimeReportService crimeReportService;

    /**
     * GET /api/crime-reports - Get all crime reports with pagination and filtering
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('DETECTIVE', 'POLICE_HEAD', 'SYSTEM_ADMIN')")
    public ResponseEntity<Page<CrimeReport>> getAllReports(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int limit,
            @RequestParam(required = false) Optional<String> status,
            @RequestParam(required = false) Optional<String> crimeType,
            @RequestParam(required = false, defaultValue = "createdAt") String sortBy) {
        
        log.info("GET /api/crime-reports - page: {}, limit: {}", page, limit);
        
        Page<CrimeReport> reports = crimeReportService.getAllReports(page, limit, status, crimeType, Optional.of(sortBy));
        return ResponseEntity.ok(reports);
    }

    /**
     * GET /api/crime-reports/:id - Get single crime report
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('DETECTIVE', 'POLICE_HEAD', 'SYSTEM_ADMIN')")
    public ResponseEntity<CrimeReport> getReportById(@PathVariable Long id) {
        log.info("GET /api/crime-reports/{}", id);
        
        CrimeReport report = crimeReportService.getReportById(id);
        return ResponseEntity.ok(report);
    }

    /**
     * POST /api/crime-reports - Create new crime report
     */
    @PostMapping
    @PreAuthorize("permitAll()")
    public ResponseEntity<CrimeReport> createReport(@Valid @RequestBody CrimeReportRequest request) {
        log.info("POST /api/crime-reports - reporter: {}", request.getReporterName());
        
        CrimeReport report = crimeReportService.createReport(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(report);
    }

    /**
     * PUT /api/crime-reports/:id - Update crime report
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('DETECTIVE', 'POLICE_HEAD', 'SYSTEM_ADMIN')")
    public ResponseEntity<CrimeReport> updateReport(
            @PathVariable Long id,
            @Valid @RequestBody CrimeReportRequest request) {
        
        log.info("PUT /api/crime-reports/{}", id);
        
        CrimeReport report = crimeReportService.updateReport(id, request);
        return ResponseEntity.ok(report);
    }

    /**
     * DELETE /api/crime-reports/:id - Delete crime report
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('DETECTIVE', 'POLICE_HEAD', 'SYSTEM_ADMIN')")
    public ResponseEntity<Void> deleteReport(@PathVariable Long id) {
        log.info("DELETE /api/crime-reports/{}", id);
        
        crimeReportService.deleteReport(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * POST /api/crime-reports/:id/submit - Submit report
     */
    @PostMapping("/{id}/submit")
    @PreAuthorize("permitAll()")
    public ResponseEntity<CrimeReport> submitReport(@PathVariable Long id) {
        log.info("POST /api/crime-reports/{}/submit", id);
        
        CrimeReport report = crimeReportService.submitReport(id);
        return ResponseEntity.ok(report);
    }

    /**
     * POST /api/crime-reports/:id/approve - Approve report
     */
    @PostMapping("/{id}/approve")
    @PreAuthorize("hasAnyRole('DETECTIVE', 'POLICE_HEAD')")
    public ResponseEntity<CrimeReport> approveReport(@PathVariable Long id) {
        log.info("POST /api/crime-reports/{}/approve", id);
        
        CrimeReport report = crimeReportService.approveReport(id);
        return ResponseEntity.ok(report);
    }

    /**
     * POST /api/crime-reports/:id/reject - Reject report
     */
    @PostMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('DETECTIVE', 'POLICE_HEAD')")
    public ResponseEntity<CrimeReport> rejectReport(
            @PathVariable Long id,
            @RequestParam String reason) {
        
        log.info("POST /api/crime-reports/{}/reject", id);
        
        CrimeReport report = crimeReportService.rejectReport(id, reason);
        return ResponseEntity.ok(report);
    }

    /**
     * GET /api/crime-reports/stats - Get statistics
     */
    @GetMapping("/stats")
    @PreAuthorize("hasAnyRole('DETECTIVE', 'POLICE_HEAD', 'SYSTEM_ADMIN')")
    public ResponseEntity<?> getStatistics() {
        log.info("GET /api/crime-reports/stats");
        
        List<CrimeReport> allReports = crimeReportService.getAllReportsList();
        
        long total = allReports.size();
        long submitted = allReports.stream()
            .filter(r -> r.getStatus() == CrimeReport.ReportStatus.SUBMITTED).count();
        long approved = allReports.stream()
            .filter(r -> r.getStatus() == CrimeReport.ReportStatus.APPROVED).count();
        long rejected = allReports.stream()
            .filter(r -> r.getStatus() == CrimeReport.ReportStatus.REJECTED).count();
        
        return ResponseEntity.ok(Map.of(
            "totalReports", total,
            "submittedReports", submitted,
            "approvedReports", approved,
            "rejectedReports", rejected
        ));
    }

    /**
     * GET /api/crime-reports/export/csv - Export as CSV
     */
    @GetMapping("/export/csv")
    @PreAuthorize("hasAnyRole('DETECTIVE', 'POLICE_HEAD', 'SYSTEM_ADMIN')")
    public ResponseEntity<?> exportCsv() {
        log.info("GET /api/crime-reports/export/csv");
        
        // TODO: Implement CSV export functionality
        return ResponseEntity.ok("CSV export feature coming soon");
    }

    /**
     * GET /api/crime-reports/export/pdf - Export as PDF
     */
    @GetMapping("/export/pdf")
    @PreAuthorize("hasAnyRole('DETECTIVE', 'POLICE_HEAD', 'SYSTEM_ADMIN')")
    public ResponseEntity<?> exportPdf() {
        log.info("GET /api/crime-reports/export/pdf");
        
        // TODO: Implement PDF export functionality
        return ResponseEntity.ok("PDF export feature coming soon");
    }
}
