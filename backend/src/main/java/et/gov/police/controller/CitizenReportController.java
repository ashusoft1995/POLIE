package et.gov.police.controller;

import et.gov.police.dto.ApiResponse;
import et.gov.police.dto.CitizenReportStatusResponse;
import et.gov.police.security.UserDetailsServiceImpl.UserDetailsImpl;
import et.gov.police.service.CitizenReportService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/citizen/reports")
public class CitizenReportController {
    private final CitizenReportService citizenReportService;

    public CitizenReportController(CitizenReportService citizenReportService) {
        this.citizenReportService = citizenReportService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<CitizenReportStatusResponse>>> getMyReports(
            @AuthenticationPrincipal UserDetailsImpl principal) {
        List<CitizenReportStatusResponse> reports = citizenReportService.getReportsFor(principal.getUser());
        return ResponseEntity.ok(new ApiResponse<>(true, "Your reports were retrieved.", reports));
    }
}
