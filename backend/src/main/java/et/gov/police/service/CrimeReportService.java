package et.gov.police.service;

import et.gov.police.dto.CrimeReportRequest;
import et.gov.police.model.CrimeReport;
import et.gov.police.model.User;
import et.gov.police.repository.CrimeReportRepository;
import et.gov.police.exception.ResourceNotFoundException;
import et.gov.police.exception.ValidationException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Service for Crime Report management
 * Handles business logic for crime report creation, retrieval, update, and deletion
 */
@Slf4j
@Service
@Transactional
public class CrimeReportService {

    @Autowired
    private CrimeReportRepository crimeReportRepository;

    /**
     * Get all crime reports with pagination and filtering
     */
    public Page<CrimeReport> getAllReports(
            int page,
            int limit,
            Optional<String> status,
            Optional<String> crimeType,
            Optional<String> sortBy) {
        
        log.info("Fetching crime reports - page: {}, limit: {}", page, limit);
        
        Sort sort = Sort.by(sortBy.orElse("createdAt")).descending();
        Pageable pageable = PageRequest.of(page, limit, sort);
        
        if (status.isPresent() && crimeType.isEmpty()) {
            return crimeReportRepository.findByStatus(
                CrimeReport.ReportStatus.valueOf(status.get()),
                pageable
            );
        }
        
        return crimeReportRepository.findAll(pageable);
    }

    /**
     * Get single crime report by ID
     */
    public CrimeReport getReportById(Long id) {
        log.info("Fetching crime report - id: {}", id);
        return crimeReportRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Crime report not found with ID: " + id
            ));
    }

    /**
     * Create new crime report
     */
    public CrimeReport createReport(CrimeReportRequest request) {
        log.info("Creating new crime report - reporter: {}", request.getReporterName());
        
        // Validate input
        validateCrimeReportRequest(request);
        
        CrimeReport report = new CrimeReport();
        report.setReporterName(request.getReporterName());
        report.setReporterPhone(request.getReporterPhone());
        report.setReporterEmail(request.getReporterEmail());
        report.setCrimeType(request.getCrimeType());
        report.setDescription(request.getDescription());
        report.setLocation(request.getLocation());
        report.setIncidentDate(request.getIncidentDate());
        report.setStatus(CrimeReport.ReportStatus.DRAFT);
        report.setCreatedAt(LocalDateTime.now());
        report.setUpdatedAt(LocalDateTime.now());
        
        CrimeReport saved = crimeReportRepository.save(report);
        log.info("Crime report created successfully - id: {}", saved.getId());
        return saved;
    }

    /**
     * Update crime report
     */
    public CrimeReport updateReport(Long id, CrimeReportRequest request) {
        log.info("Updating crime report - id: {}", id);
        
        validateCrimeReportRequest(request);
        
        CrimeReport report = getReportById(id);
        
        report.setReporterName(request.getReporterName());
        report.setReporterPhone(request.getReporterPhone());
        report.setReporterEmail(request.getReporterEmail());
        report.setCrimeType(request.getCrimeType());
        report.setDescription(request.getDescription());
        report.setLocation(request.getLocation());
        report.setIncidentDate(request.getIncidentDate());
        report.setUpdatedAt(LocalDateTime.now());
        
        CrimeReport updated = crimeReportRepository.save(report);
        log.info("Crime report updated successfully - id: {}", updated.getId());
        return updated;
    }

    /**
     * Delete crime report
     */
    public void deleteReport(Long id) {
        log.info("Deleting crime report - id: {}", id);
        
        CrimeReport report = getReportById(id);
        crimeReportRepository.delete(report);
        
        log.info("Crime report deleted successfully - id: {}", id);
    }

    /**
     * Submit crime report
     */
    public CrimeReport submitReport(Long id) {
        log.info("Submitting crime report - id: {}", id);
        
        CrimeReport report = getReportById(id);
        report.setStatus(CrimeReport.ReportStatus.SUBMITTED);
        report.setUpdatedAt(LocalDateTime.now());
        
        CrimeReport updated = crimeReportRepository.save(report);
        log.info("Crime report submitted successfully - id: {}", updated.getId());
        return updated;
    }

    /**
     * Approve crime report
     */
    public CrimeReport approveReport(Long id) {
        log.info("Approving crime report - id: {}", id);
        
        CrimeReport report = getReportById(id);
        report.setStatus(CrimeReport.ReportStatus.APPROVED);
        report.setUpdatedAt(LocalDateTime.now());
        
        CrimeReport updated = crimeReportRepository.save(report);
        log.info("Crime report approved successfully - id: {}", updated.getId());
        return updated;
    }

    /**
     * Reject crime report
     */
    public CrimeReport rejectReport(Long id, String reason) {
        log.info("Rejecting crime report - id: {}", id);
        
        CrimeReport report = getReportById(id);
        report.setStatus(CrimeReport.ReportStatus.REJECTED);
        report.setRejectionReason(reason);
        report.setUpdatedAt(LocalDateTime.now());
        
        CrimeReport updated = crimeReportRepository.save(report);
        log.info("Crime report rejected successfully - id: {}", updated.getId());
        return updated;
    }

    /**
     * Get reports by status
     */
    public List<CrimeReport> getReportsByStatus(CrimeReport.ReportStatus status) {
        log.info("Fetching crime reports by status - status: {}", status);
        return crimeReportRepository.findByStatusOrderBySubmittedAtDesc(status);
    }

    /**
     * Get reports assigned to officer
     */
    public List<CrimeReport> getReportsByOfficer(User officer) {
        log.info("Fetching crime reports for officer - officerId: {}", officer.getId());
        return crimeReportRepository.findByAssignedOfficerOrderBySubmittedAtDesc(officer);
    }

    /**
     * Validate crime report request
     */
    private void validateCrimeReportRequest(CrimeReportRequest request) {
        if (request.getReporterName() == null || request.getReporterName().trim().isEmpty()) {
            throw new ValidationException("Reporter name is required");
        }
        
        if (request.getReporterName().length() < 4) {
            throw new ValidationException("Reporter name must be at least 4 characters");
        }
        
        if (request.getReporterPhone() == null || !request.getReporterPhone().matches("^(09|07)\\d{8}$")) {
            throw new ValidationException("Phone must be 09/07 followed by 8 digits");
        }
        
        if (request.getDescription() == null || request.getDescription().trim().isEmpty()) {
            throw new ValidationException("Description is required");
        }
        
        if (request.getDescription().length() < 20) {
            throw new ValidationException("Description must be at least 20 characters");
        }
        
        if (request.getLocation() == null || request.getLocation().trim().isEmpty()) {
            throw new ValidationException("Location is required");
        }
        
        if (request.getIncidentDate() != null && request.getIncidentDate().isAfter(LocalDateTime.now())) {
            throw new ValidationException("Incident date cannot be in the future");
        }
    }
}
