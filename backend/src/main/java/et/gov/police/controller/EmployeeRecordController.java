package et.gov.police.controller;

import et.gov.police.dto.ApiResponse;
import et.gov.police.dto.EmployeeRecordResponse;
import et.gov.police.dto.EmployeeRequest;
import et.gov.police.dto.EmployeeReviewRequest;
import et.gov.police.model.User;
import et.gov.police.security.UserDetailsServiceImpl;
import et.gov.police.service.EmployeeRecordService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;

import java.util.List;

@RestController
@RequestMapping("/api/employee-records")
@CrossOrigin(origins = "*")
public class EmployeeRecordController {
    private final EmployeeRecordService employeeRecordService;

    public EmployeeRecordController(EmployeeRecordService employeeRecordService) {
        this.employeeRecordService = employeeRecordService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<EmployeeRecordResponse>>> getAllRecords() {
        return ResponseEntity.ok(new ApiResponse<>(
                true, "Employee records retrieved successfully", employeeRecordService.getAllRecords()));
    }

    @PostMapping
    @PreAuthorize("hasRole('HR')")
    public ResponseEntity<ApiResponse<EmployeeRecordResponse>> createRecord(
            @Valid @RequestBody EmployeeRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(new ApiResponse<>(
                true, "Employee record submitted for Police Head approval",
                employeeRecordService.createRecord(request, getUser(authentication))));
    }

    @PutMapping("/{id}/review")
    @PreAuthorize("hasRole('POLICE_HEAD')")
    public ResponseEntity<ApiResponse<EmployeeRecordResponse>> reviewRecord(
            @PathVariable Long id,
            @RequestBody EmployeeReviewRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(new ApiResponse<>(
                true, "Staff record reviewed successfully",
                employeeRecordService.reviewRecord(id, request, getUser(authentication))));
    }

    private User getUser(Authentication authentication) {
        return ((UserDetailsServiceImpl.UserDetailsImpl) authentication.getPrincipal()).getUser();
    }
}
