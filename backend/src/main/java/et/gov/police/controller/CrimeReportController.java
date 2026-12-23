package et.gov.police.controller;

import et.gov.police.dto.ApiResponse;
import et.gov.police.dto.CrimeReportRequest;
import et.gov.police.model.CrimeReport;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.User;
import et.gov.police.service.CrimeReportService;
import et.gov.police.service.CitizenReportSubmitterResolver;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import et.gov.police.security.UserDetailsServiceImpl.UserDetailsImpl;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/crime-reports")
@CrossOrigin(origins = "*")
public class CrimeReportController {
    
    private final CrimeReportService crimeReportService;
    private final CitizenReportSubmitterResolver submitterResolver;
    
    public CrimeReportController(
            CrimeReportService crimeReportService,
            CitizenReportSubmitterResolver submitterResolver) {
        this.crimeReportService = crimeReportService;
        this.submitterResolver = submitterResolver;
    }
    
    @PostMapping
    public ResponseEntity<ApiResponse<CrimeReport>> submitReport(
            @RequestBody CrimeReportRequest request,
            @AuthenticationPrincipal UserDetailsImpl principal) {
        try {
            User submitter = submitterResolver.resolve(
                    principal == null ? null : principal.getUser(),
                    request == null ? null : request.getCitizenNumber());
            CrimeReport report = crimeReportService.submitReport(
                    request, submitter);
            return ResponseEntity.ok(new ApiResponse<>(true, "Crime report submitted successfully", report));
        } catch (ValidationException e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    @GetMapping("/location-boundary-status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getLocationBoundaryStatus() {
        boolean configured = crimeReportService.isLocationBoundaryConfigured();
        return ResponseEntity.ok(ApiResponse.success(
                configured ? "Hossana boundary is configured." : "Hossana boundary data is not configured.",
                Map.of("configured", configured)));
    }
    
    @GetMapping
    public ResponseEntity<ApiResponse<List<CrimeReport>>> getAllReports() {
        List<CrimeReport> reports = crimeReportService.getAllReports();
        return ResponseEntity.ok(new ApiResponse<>(true, "Reports retrieved successfully", reports));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CrimeReport>> getReportById(@PathVariable Long id) {
        try {
            CrimeReport report = crimeReportService.getReportById(id);
            return ResponseEntity.ok(new ApiResponse<>(true, "Report retrieved successfully", report));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @GetMapping("/status/{status}")
    public ResponseEntity<ApiResponse<List<CrimeReport>>> getReportsByStatus(@PathVariable String status) {
        List<CrimeReport> reports = crimeReportService.getReportsByStatus(
                CrimeReport.ReportStatus.valueOf(status.toUpperCase()));
        return ResponseEntity.ok(new ApiResponse<>(true, "Reports retrieved successfully", reports));
    }
    
    @PostMapping("/{id}/assign/{officerId}")
    @PreAuthorize("hasRole('POLICE_HEAD')")
    public ResponseEntity<ApiResponse<CrimeReport>> assignOfficer(
            @PathVariable Long id, 
            @PathVariable Long officerId) {
        try {
            CrimeReport report = crimeReportService.assignOfficer(id, officerId);
            return ResponseEntity.ok(new ApiResponse<>(true, "Officer assigned successfully", report));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }
    
    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('POLICE_HEAD', 'PREVENTIVE')")
    public ResponseEntity<ApiResponse<CrimeReport>> updateStatus(
            @PathVariable Long id,
            @RequestParam String status,
            @RequestParam(required = false) String notes,
            @AuthenticationPrincipal UserDetailsImpl principal) {
        try {
            CrimeReport report = crimeReportService.updateStatus(
                    id, CrimeReport.ReportStatus.valueOf(status.toUpperCase()), notes, principal.getUser());
            return ResponseEntity.ok(new ApiResponse<>(true, "Status updated successfully", report));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }
    
    @GetMapping("/officer/{officerId}")
    public ResponseEntity<ApiResponse<List<CrimeReport>>> getOfficerReports(@PathVariable Long officerId) {
        List<CrimeReport> reports = crimeReportService.getOfficerReports(officerId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Reports retrieved successfully", reports));
    }
    
    @GetMapping("/stats/count/{status}")
    public ResponseEntity<ApiResponse<Long>> countByStatus(@PathVariable String status) {
        Long count = crimeReportService.countByStatus(
                CrimeReport.ReportStatus.valueOf(status.toUpperCase()));
        return ResponseEntity.ok(new ApiResponse<>(true, "Count retrieved successfully", count));
    }

    @PostMapping("/{id}/approve")
    @PreAuthorize("hasRole('POLICE_HEAD')")
    public ResponseEntity<ApiResponse<CrimeReport>> approveReport(
            @PathVariable Long id,
            @RequestParam(required = false) String notes) {
        try {
            CrimeReport report = crimeReportService.approveReport(id, notes);
            return ResponseEntity.ok(new ApiResponse<>(true, "Report approved for investigation", report));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    @PostMapping("/{id}/reject")
    @PreAuthorize("hasRole('POLICE_HEAD')")
    public ResponseEntity<ApiResponse<CrimeReport>> rejectReport(
            @PathVariable Long id,
            @RequestParam(required = false) String notes) {
        try {
            CrimeReport report = crimeReportService.rejectReport(id, notes);
            return ResponseEntity.ok(new ApiResponse<>(true, "Report rejected", report));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }
}
