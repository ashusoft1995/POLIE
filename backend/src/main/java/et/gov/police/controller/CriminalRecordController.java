package et.gov.police.controller;

import et.gov.police.dto.ApiResponse;
import et.gov.police.dto.CriminalRecordRequest;
import et.gov.police.dto.CriminalRecordResponse;
import et.gov.police.security.UserDetailsServiceImpl.UserDetailsImpl;
import et.gov.police.service.CriminalRecordService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/criminal-records")
public class CriminalRecordController {
    private final CriminalRecordService service;

    public CriminalRecordController(CriminalRecordService service) {
        this.service = service;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('PREVENTIVE', 'POLICE_HEAD', 'DETECTIVE', 'SYSTEM_ADMIN')")
    public ResponseEntity<ApiResponse<List<CriminalRecordResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok("Criminal records retrieved.", service.getAll()));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('PREVENTIVE', 'POLICE_HEAD', 'DETECTIVE')")
    public ResponseEntity<ApiResponse<CriminalRecordResponse>> create(
            @RequestBody CriminalRecordRequest request,
            @AuthenticationPrincipal UserDetailsImpl principal) {
        return ResponseEntity.ok(ApiResponse.ok("Criminal record created.", service.create(request, principal.getUser())));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('PREVENTIVE', 'POLICE_HEAD', 'DETECTIVE')")
    public ResponseEntity<ApiResponse<CriminalRecordResponse>> update(
            @PathVariable Long id,
            @RequestBody CriminalRecordRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Criminal record updated.", service.update(id, request)));
    }
}
