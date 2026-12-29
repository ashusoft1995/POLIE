package et.gov.police.controller;

import et.gov.police.dto.ApiResponse;
import et.gov.police.dto.NominationRequest;
import et.gov.police.model.Nomination;
import et.gov.police.model.User;
import et.gov.police.security.UserDetailsServiceImpl.UserDetailsImpl;
import et.gov.police.service.CitizenReportSubmitterResolver;
import et.gov.police.service.NominationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/nominations")
@CrossOrigin(origins = "*")
public class NominationController {
    
    private final NominationService nominationService;
    private final CitizenReportSubmitterResolver submitterResolver;
    
    public NominationController(
            NominationService nominationService,
            CitizenReportSubmitterResolver submitterResolver) {
        this.nominationService = nominationService;
        this.submitterResolver = submitterResolver;
    }
    
    @PostMapping
    public ResponseEntity<ApiResponse<Nomination>> submitNomination(
            @RequestBody NominationRequest request,
            @AuthenticationPrincipal UserDetailsImpl principal) {
        try {
            User submitter = submitterResolver.resolve(
                    principal == null ? null : principal.getUser(), request.getCitizenNumber());
            Nomination nomination = nominationService.submitNomination(
                    request, submitter);
            return ResponseEntity.ok(new ApiResponse<>(true, "Nomination submitted successfully", nomination));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }
    
    @GetMapping
    public ResponseEntity<ApiResponse<List<Nomination>>> getAllNominations() {
        List<Nomination> nominations = nominationService.getAllNominations();
        return ResponseEntity.ok(new ApiResponse<>(true, "Nominations retrieved successfully", nominations));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Nomination>> getNominationById(@PathVariable Long id) {
        try {
            Nomination nomination = nominationService.getNominationById(id);
            return ResponseEntity.ok(new ApiResponse<>(true, "Nomination retrieved successfully", nomination));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @GetMapping("/status/{status}")
    public ResponseEntity<ApiResponse<List<Nomination>>> getNominationsByStatus(@PathVariable String status) {
        List<Nomination> nominations = nominationService.getNominationsByStatus(
                Nomination.NominationStatus.valueOf(status.toUpperCase()));
        return ResponseEntity.ok(new ApiResponse<>(true, "Nominations retrieved successfully", nominations));
    }
    
    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('POLICE_HEAD', 'PREVENTIVE')")
    public ResponseEntity<ApiResponse<Nomination>> updateStatus(
            @PathVariable Long id,
            @RequestParam String status,
            @RequestParam(required = false) String notes,
            Authentication authentication) {
        try {
            User reviewer = ((UserDetailsImpl) authentication.getPrincipal()).getUser();
            Nomination nomination = nominationService.updateStatus(
                    id, Nomination.NominationStatus.valueOf(status.toUpperCase()), notes, reviewer);
            return ResponseEntity.ok(new ApiResponse<>(true, "Status updated successfully", nomination));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }
    
    @GetMapping("/stats/count/{status}")
    public ResponseEntity<ApiResponse<Long>> countByStatus(@PathVariable String status) {
        Long count = nominationService.countByStatus(
                Nomination.NominationStatus.valueOf(status.toUpperCase()));
        return ResponseEntity.ok(new ApiResponse<>(true, "Count retrieved successfully", count));
    }
}
