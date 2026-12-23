package et.gov.police.controller;

import et.gov.police.dto.ApiResponse;
import et.gov.police.dto.MissingPersonRequest;
import et.gov.police.model.MissingPerson;
import et.gov.police.model.User;
import et.gov.police.security.UserDetailsServiceImpl.UserDetailsImpl;
import et.gov.police.service.CitizenReportSubmitterResolver;
import et.gov.police.service.MissingPersonService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/missing-persons")
@CrossOrigin(origins = "*")
public class MissingPersonController {
    
    private final MissingPersonService missingPersonService;
    private final CitizenReportSubmitterResolver submitterResolver;
    
    public MissingPersonController(
            MissingPersonService missingPersonService,
            CitizenReportSubmitterResolver submitterResolver) {
        this.missingPersonService = missingPersonService;
        this.submitterResolver = submitterResolver;
    }
    
    @PostMapping
    public ResponseEntity<ApiResponse<MissingPerson>> submitReport(
            @RequestBody MissingPersonRequest request,
            @AuthenticationPrincipal UserDetailsImpl principal) {
        try {
            User submitter = submitterResolver.resolve(
                    principal == null ? null : principal.getUser(), request.getCitizenNumber());
            MissingPerson report = missingPersonService.submitReport(
                    request, submitter);
            return ResponseEntity.ok(new ApiResponse<>(true, "Missing person report submitted successfully", report));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }
    
    @GetMapping
    public ResponseEntity<ApiResponse<List<MissingPerson>>> getAllReports() {
        List<MissingPerson> reports = missingPersonService.getAllReports();
        return ResponseEntity.ok(new ApiResponse<>(true, "Reports retrieved successfully", reports));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MissingPerson>> getReportById(@PathVariable Long id) {
        try {
            MissingPerson report = missingPersonService.getReportById(id);
            return ResponseEntity.ok(new ApiResponse<>(true, "Report retrieved successfully", report));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @GetMapping("/status/{status}")
    public ResponseEntity<ApiResponse<List<MissingPerson>>> getReportsByStatus(@PathVariable String status) {
        List<MissingPerson> reports = missingPersonService.getReportsByStatus(
                MissingPerson.ReportStatus.valueOf(status.toUpperCase()));
        return ResponseEntity.ok(new ApiResponse<>(true, "Reports retrieved successfully", reports));
    }
    
    @PostMapping("/{id}/assign/{officerId}")
    @PreAuthorize("hasRole('POLICE_HEAD')")
    public ResponseEntity<ApiResponse<MissingPerson>> assignOfficer(
            @PathVariable Long id, 
            @PathVariable Long officerId,
            Authentication authentication) {
        try {
            User assignedBy = ((UserDetailsImpl) authentication.getPrincipal()).getUser();
            MissingPerson report = missingPersonService.assignOfficer(id, officerId, assignedBy);
            return ResponseEntity.ok(new ApiResponse<>(true, "Officer assigned successfully", report));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }
    
    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('POLICE_HEAD', 'DETECTIVE', 'PREVENTIVE')")
    public ResponseEntity<ApiResponse<MissingPerson>> updateStatus(
            @PathVariable Long id,
            @RequestParam String status,
            @RequestParam(required = false) String notes,
            Authentication authentication) {
        try {
            User updatedBy = ((UserDetailsImpl) authentication.getPrincipal()).getUser();
            MissingPerson report = missingPersonService.updateStatus(
                    id, MissingPerson.ReportStatus.valueOf(status.toUpperCase()), notes, updatedBy);
            return ResponseEntity.ok(new ApiResponse<>(true, "Status updated successfully", report));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }
    
    @GetMapping("/officer/{officerId}")
    @PreAuthorize("hasAnyRole('POLICE_HEAD', 'DETECTIVE')")
    public ResponseEntity<ApiResponse<List<MissingPerson>>> getOfficerReports(
            @PathVariable Long officerId,
            Authentication authentication) {
        try {
            User requestedBy = ((UserDetailsImpl) authentication.getPrincipal()).getUser();
            List<MissingPerson> reports = missingPersonService.getOfficerReports(officerId, requestedBy);
            return ResponseEntity.ok(new ApiResponse<>(true, "Reports retrieved successfully", reports));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }
}
