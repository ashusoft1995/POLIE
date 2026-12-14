package et.gov.police.controller;

import et.gov.police.dto.ApiResponse;
import et.gov.police.dto.TrafficReportRequest;
import et.gov.police.model.TrafficReport;
import et.gov.police.model.User;
import et.gov.police.security.UserDetailsServiceImpl.UserDetailsImpl;
import et.gov.police.service.CitizenReportSubmitterResolver;
import et.gov.police.service.TrafficReportService;
import org.springframework.http.ResponseEntity;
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
    public ResponseEntity<ApiResponse<TrafficReport>> assign(@PathVariable Long id, @PathVariable Long officerId) {
        try {
            return ResponseEntity.ok(new ApiResponse<>(true, "OK", trafficReportService.assignOfficer(id, officerId)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<ApiResponse<TrafficReport>> updateStatus(
            @PathVariable Long id,
            @RequestParam String status,
            @RequestParam(required = false) String notes) {
        try {
            TrafficReport report = trafficReportService.updateStatus(
                id, TrafficReport.ReportStatus.valueOf(status.toUpperCase()), notes);
            return ResponseEntity.ok(new ApiResponse<>(true, "OK", report));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    @GetMapping("/officer/{officerId}")
    public ResponseEntity<ApiResponse<List<TrafficReport>>> getOfficerReports(@PathVariable Long officerId) {
        return ResponseEntity.ok(new ApiResponse<>(true, "OK", trafficReportService.getOfficerReports(officerId)));
    }
}
