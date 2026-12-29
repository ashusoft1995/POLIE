package et.gov.police.controller;

import et.gov.police.dto.ApiResponse;
import et.gov.police.dto.TrafficReportRequest;
import et.gov.police.model.TrafficReport;
import et.gov.police.model.User;
import et.gov.police.security.UserDetailsServiceImpl.UserDetailsImpl;
import et.gov.police.service.CitizenReportSubmitterResolver;
import et.gov.police.service.TrafficReportService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/traffic-reports")
@CrossOrigin(origins = "*")
public class TrafficReportController {

    private final TrafficReportService trafficReportService;
    private final CitizenReportSubmitterResolver submitterResolver;

    public TrafficReportController(
            TrafficReportService trafficReportService,
            CitizenReportSubmitterResolver submitterResolver) {
        this.trafficReportService = trafficReportService;
        this.submitterResolver = submitterResolver;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<TrafficReport>> submit(
            @RequestBody TrafficReportRequest request,
            @AuthenticationPrincipal UserDetailsImpl principal) {
        try {
            User submitter = submitterResolver.resolve(
                    principal == null ? null : principal.getUser(), request.getCitizenNumber());
            TrafficReport report = trafficReportService.submitReport(
                    request, submitter);
            return ResponseEntity.ok(new ApiResponse<>(true, "Traffic report submitted successfully", report));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<TrafficReport>>> getAll() {
        return ResponseEntity.ok(new ApiResponse<>(true, "OK", trafficReportService.getAllReports()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<TrafficReport>> getById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(new ApiResponse<>(true, "OK", trafficReportService.getReportById(id)));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<ApiResponse<List<TrafficReport>>> getByStatus(@PathVariable String status) {
        try {
            List<TrafficReport> reports = trafficReportService.getReportsByStatus(
                TrafficReport.ReportStatus.valueOf(status.toUpperCase()));
            return ResponseEntity.ok(new ApiResponse<>(true, "OK", reports));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    @PostMapping("/{id}/assign/{officerId}")
    @PreAuthorize("hasAnyRole('TRAFFIC', 'POLICE_HEAD', 'SYSTEM_ADMIN')")
    public ResponseEntity<ApiResponse<TrafficReport>> assign(
            @PathVariable Long id,
            @PathVariable Long officerId,
            Authentication authentication) {
        try {
            User assignedBy = ((UserDetailsImpl) authentication.getPrincipal()).getUser();
            return ResponseEntity.ok(new ApiResponse<>(
                    true, "OK", trafficReportService.assignOfficer(id, officerId, assignedBy)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('TRAFFIC', 'POLICE_HEAD', 'SYSTEM_ADMIN', 'PREVENTIVE')")
    public ResponseEntity<ApiResponse<TrafficReport>> updateStatus(
            @PathVariable Long id,
            @RequestParam String status,
            @RequestParam(required = false) String notes,
            Authentication authentication) {
        try {
            User updatedBy = ((UserDetailsImpl) authentication.getPrincipal()).getUser();
            TrafficReport report = trafficReportService.updateStatus(
                id, TrafficReport.ReportStatus.valueOf(status.toUpperCase()), notes, updatedBy);
            return ResponseEntity.ok(new ApiResponse<>(true, "OK", report));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    @GetMapping("/officer/{officerId}")
    @PreAuthorize("hasAnyRole('TRAFFIC', 'POLICE_HEAD', 'SYSTEM_ADMIN')")
    public ResponseEntity<ApiResponse<List<TrafficReport>>> getOfficerReports(
            @PathVariable Long officerId,
            Authentication authentication) {
        try {
            User requestedBy = ((UserDetailsImpl) authentication.getPrincipal()).getUser();
            return ResponseEntity.ok(new ApiResponse<>(
                    true, "OK", trafficReportService.getOfficerReports(officerId, requestedBy)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }
}
