package et.gov.police.controller;

import et.gov.police.dto.ApiResponse;
import et.gov.police.dto.EmployeeRecordResponse;
import et.gov.police.dto.EmployeeRequest;
import et.gov.police.service.EmployeeRecordService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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
    public ResponseEntity<ApiResponse<EmployeeRecordResponse>> createRecord(
            @Valid @RequestBody EmployeeRequest request) {
        return ResponseEntity.ok(new ApiResponse<>(
                true, "Employee record created successfully", employeeRecordService.createRecord(request)));
    }
}
