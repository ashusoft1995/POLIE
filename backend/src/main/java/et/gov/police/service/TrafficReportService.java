package et.gov.police.service;

import et.gov.police.dto.TrafficReportRequest;
import et.gov.police.model.TrafficReport;
import et.gov.police.model.User;
import et.gov.police.repository.TrafficReportRepository;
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
 * Service for Traffic Report management
 */
@Slf4j
@Service
@Transactional
public class TrafficReportService {

    @Autowired
    private TrafficReportRepository trafficReportRepository;

    public Page<TrafficReport> getAllReports(int page, int limit, Optional<String> status) {
        log.info("Fetching traffic reports - page: {}, limit: {}", page, limit);
        Sort sort = Sort.by("createdAt").descending();
        Pageable pageable = PageRequest.of(page, limit, sort);
        return trafficReportRepository.findAll(pageable);
    }

    public TrafficReport getReportById(Long id) {
        log.info("Fetching traffic report - id: {}", id);
        return trafficReportRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Traffic report not found with ID: " + id));
    }

    public TrafficReport createReport(TrafficReportRequest request) {
        log.info("Creating traffic report - reporter: {}", request.getReporterName());
        validateTrafficRequest(request);

        TrafficReport report = new TrafficReport();
        report.setReporterName(request.getReporterName());
        report.setReporterPhone(request.getReporterPhone());
        report.setLicensePlate(request.getLicensePlate());
        report.setVehicleType(request.getVehicleType());
        report.setIncidentType(request.getIncidentType());
        report.setSeverity(request.getSeverity());
        report.setLocation(request.getLocation());
        report.setIncidentDate(request.getIncidentDate());
        report.setDescription(request.getDescription());
        report.setStatus(TrafficReport.ReportStatus.DRAFT);
        report.setCreatedAt(LocalDateTime.now());

        TrafficReport saved = trafficReportRepository.save(report);
        log.info("Traffic report created - id: {}", saved.getId());
        return saved;
    }

    public TrafficReport updateReport(Long id, TrafficReportRequest request) {
        log.info("Updating traffic report - id: {}", id);
        validateTrafficRequest(request);
        
        TrafficReport report = getReportById(id);
        report.setReporterName(request.getReporterName());
        report.setReporterPhone(request.getReporterPhone());
        report.setLicensePlate(request.getLicensePlate());
        report.setSeverity(request.getSeverity());
        report.setDescription(request.getDescription());
        report.setUpdatedAt(LocalDateTime.now());
        
        return trafficReportRepository.save(report);
    }

    public void deleteReport(Long id) {
        log.info("Deleting traffic report - id: {}", id);
        TrafficReport report = getReportById(id);
        trafficReportRepository.delete(report);
    }

    public List<TrafficReport> getReportsByStatus(TrafficReport.ReportStatus status) {
        log.info("Fetching traffic reports by status - status: {}", status);
        return trafficReportRepository.findByStatusOrderBySubmittedAtDesc(status);
    }

    private void validateTrafficRequest(TrafficReportRequest request) {
        if (request.getReporterName() == null || request.getReporterName().trim().isEmpty()) {
            throw new ValidationException("Reporter name is required");
        }
        
        if (request.getReporterPhone() == null || !request.getReporterPhone().matches("^(09|07)\\d{8}$")) {
            throw new ValidationException("Phone must be 09/07 followed by 8 digits");
        }
    }
}
